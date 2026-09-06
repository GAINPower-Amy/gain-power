import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// verifyOrganization — IRS/ProPublica verification for directory organizations.
//
// Admin-only. Two actions:
//   { action: "search", query: "org name" }
//     -> returns candidate matches from ProPublica Nonprofit Explorer (name, EIN,
//        subsection code, city/state, income) for an admin to pick from.
//   { action: "confirm", org_id: "...", ein: "..." }
//     -> fetches the org record by EIN, writes ein / verified_legal_structure /
//        verification_source / verification_checked_at, marks verified, and
//        returns a mismatch flag plus a suggested budget_scale from 990 revenue.
//
// Anti-hallucination rules:
//   - verified_legal_structure stores what the IRS actually says; the org's
//     self-reported legal_structure is only auto-filled when EMPTY, never overwritten.
//   - suggested_budget_scale is RETURNED for admin review, never auto-written.
//
// Scope: 501(c) orgs only (ProPublica covers c3/c4/c5/c6 etc.). PACs, Super PACs,
// 527s and party committees require FEC API verification — Phase 2 (needs API key).

const SUBSECTION_MAP: Record<number, string> = {
  3: '501c3',
  4: '501c4',
  5: '501c5',
  6: '501c6',
};

const PAC_STRUCTURES = new Set(['federal_pac', 'federal_superpac', 'hybrid_pac', 'state_pac', '527']);

const budgetScaleFromRevenue = (revenue: unknown): string | null => {
  const r = Number(revenue);
  if (revenue == null || Number.isNaN(r)) return null;
  if (r < 1_000_000) return 'under_1m';
  if (r < 5_000_000) return '1m_to_5m';
  if (r < 20_000_000) return '5m_to_20m';
  return '20m_plus';
};

const digitsOnly = (value: unknown): string => String(value || '').replace(/[^0-9]/g, '');

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Authentication required' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Admin access required' }, { status: 403 });

    const body = await req.json();
    const action = String(body?.action || '').trim();

    if (action === 'search') {
      const query = String(body?.query || '').trim();
      if (!query) return Response.json({ error: 'query is required for search' }, { status: 400 });

      const url = `https://projects.propublica.org/nonprofits/api/v2/search.json?q=${encodeURIComponent(query)}`;
      const res = await fetch(url);
      if (!res.ok) return Response.json({ error: `ProPublica search failed (${res.status})` }, { status: 502 });
      const data = await res.json();

      const candidates = (data?.organizations || []).slice(0, 10).map((o: Record<string, unknown>) => ({
        ein: digitsOnly(o.ein),
        name: o.name ?? null,
        city: o.city ?? null,
        state: o.state ?? null,
        subsection_code: o.subseccd ?? null,
        legal_structure: SUBSECTION_MAP[Number(o.subseccd)] || 'other_nonprofit',
        income_amount: o.income_amount ?? null,
      }));

      return Response.json({ total: data?.total_results ?? candidates.length, candidates });
    }

    if (action === 'confirm') {
      const orgId = String(body?.org_id || '').trim();
      const ein = digitsOnly(body?.ein);
      if (!orgId || !ein) return Response.json({ error: 'org_id and ein are required for confirm' }, { status: 400 });
      if (ein.length !== 9) return Response.json({ error: 'EIN must be 9 digits' }, { status: 400 });

      const org = await base44.asServiceRole.entities.Organization.get(orgId);
      if (!org) return Response.json({ error: 'Organization not found' }, { status: 404 });

      if (PAC_STRUCTURES.has(String(org.legal_structure || ''))) {
        return Response.json({
          error: 'This org is a PAC/527 — ProPublica only covers 501(c) organizations. FEC verification is Phase 2.',
          code: 'FEC_REQUIRED',
        }, { status: 422 });
      }

      const res = await fetch(`https://projects.propublica.org/nonprofits/api/v2/organizations/${ein}.json`);
      if (res.status === 404) return Response.json({ error: 'EIN not found in ProPublica Nonprofit Explorer' }, { status: 404 });
      if (!res.ok) return Response.json({ error: `ProPublica lookup failed (${res.status})` }, { status: 502 });
      const data = await res.json();

      const irsOrg = data?.organization;
      if (!irsOrg) return Response.json({ error: 'No organization record in ProPublica response' }, { status: 502 });

      const verifiedStructure = SUBSECTION_MAP[Number(irsOrg.subsection_code)] || 'other_nonprofit';
      const latestFiling = (data?.filings_with_data || [])[0] || null;
      const revenue = latestFiling?.totrevenue ?? null;

      const now = new Date().toISOString();
      const update: Record<string, unknown> = {
        ein,
        verified_legal_structure: verifiedStructure,
        verification_source: 'propublica_irs',
        verification_checked_at: now,
        verification_status: 'verified',
        is_verified: true,
        verified_at: now,
      };
      // Auto-fill self-reported legal_structure only when empty; never overwrite what the org claims.
      if (!org.legal_structure) update.legal_structure = verifiedStructure;

      await base44.asServiceRole.entities.Organization.update(orgId, update);

      return Response.json({
        verified: true,
        ein,
        irs_name: irsOrg.name ?? null,
        irs_city: irsOrg.city ?? null,
        irs_state: irsOrg.state ?? null,
        verified_legal_structure: verifiedStructure,
        self_reported_legal_structure: org.legal_structure || null,
        mismatch: Boolean(org.legal_structure && org.legal_structure !== verifiedStructure),
        latest_revenue: revenue,
        suggested_budget_scale: budgetScaleFromRevenue(revenue),
        current_budget_scale: org.budget_scale || null,
      });
    }

    return Response.json({ error: "action must be 'search' or 'confirm'" }, { status: 400 });
  } catch (err) {
    return Response.json({ error: String((err as Error)?.message || err) }, { status: 500 });
  }
});
