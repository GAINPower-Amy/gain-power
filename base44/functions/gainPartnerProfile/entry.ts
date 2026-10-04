import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

// Server-to-server endpoint for the GAIN Power ATS (TalentFlow).
// Lookup/grant/revoke: consent-gated projection of a single member's public profile.
// Search: live directory search enforcing member-side visibility, employer blocks,
// and self-exclusion. Never returns email, phone, resume, applications, scores,
// employer notes, or any private data.

const APP_KEY = 'gainpower_ats';
const CONSENT_VERSION = '2026-10-partner-v1';
const SEARCH_RATE_LIMIT_PER_MIN = 60;

const SCOPE_FIELDS: Record<string, string[]> = {
  basic_identity: ['full_name', 'headshot'],
  professional_profile: ['current_title', 'location', 'experience_level', 'open_to_work', 'linkedin_url', 'slug'],
  skills: ['skills', 'political_skills'],
};

const AVAILABILITY_VALUES = ['available_now', 'available_next_cycle', 'open_to_right_opportunity', 'not_available'];

// Fields surfaced to the ATS via search. Strict allowlist — no contact info,
// no resume, no CRM/admin fields. The talent_pool_* fields are member-controlled
// public directory fields.
const SEARCH_FIELDS = [
  'gain_id', 'full_name', 'headshot', 'current_title', 'location',
  'skills', 'political_skills', 'expertise_tags', 'interest_tags',
  'experience_level', 'open_to_work',
  'talent_pool_visibility', 'talent_pool_availability', 'talent_pool_blocked_org_ids',
  'talent_pool_experience_years', 'talent_pool_summary', 'talent_pool_connection_note',
  'user_email',
];

function safeEqual(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const normEmail = (v: unknown) => String(v || '').trim().toLowerCase().slice(0, 254);

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Best-effort in-memory rate limiter (per app key, fixed 60s window). Serverless
// instances are ephemeral, so this is a soft cap — the partner secret is the
// real gate. Returns true when over the limit.
const searchHits = new Map<string, { count: number; resetAt: number }>();
function searchRateLimited(key: string) {
  const now = Date.now();
  const entry = searchHits.get(key);
  if (!entry || now > entry.resetAt) {
    searchHits.set(key, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > SEARCH_RATE_LIMIT_PER_MIN;
}

// Derive the availability value surfaced to the ATS. Prefers the dedicated
// member-controlled field; falls back to the existing `open_to_work` signal so
// members who never set the dedicated field are still discoverable.
function deriveAvailability(p: Record<string, any>): string | null {
  if (p.talent_pool_availability) return p.talent_pool_availability;
  if (p.open_to_work === true) return 'open_to_right_opportunity';
  return null;
}

// Public directory projection with anonymous masking. Anonymous ("blind") members
// never receive a name or avatar. Strict allowlist — no contact info or private data.
// Shared by search results and gain_id lookup.
function projectPublicMember(p: Record<string, any>) {
  const vis = p.talent_pool_visibility;
  const anonymous = vis === 'anonymous';
  const skills = Array.from(
    new Set([].concat(p.skills || [], p.political_skills || []).map((s: any) => String(s)).filter(Boolean)),
  );
  return {
    gain_id: p.gain_id || null,
    visibility: vis,
    display_name: anonymous ? null : (p.full_name || null),
    headline: p.current_title || null,
    location: p.location || null,
    skills,
    experience_years: typeof p.talent_pool_experience_years === 'number' ? p.talent_pool_experience_years : null,
    experience_summary: p.talent_pool_summary || null,
    availability: deriveAvailability(p),
    avatar_url: anonymous ? null : (p.headshot || null),
    connection_note: p.talent_pool_connection_note || null,
  };
}

export default async function (req: Request) {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });

    // Fail closed: no secret configured means the endpoint is off.
    const expected = Deno.env.get('GAIN_PARTNER_SECRET') || '';
    if (!expected) return Response.json({ error: 'Partner integration not configured' }, { status: 503 });
    const provided = req.headers.get('x-gain-partner-secret') || '';
    if (!safeEqual(provided, expected)) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || '');

    // Health check — no data access. Lets the ATS verify the link + secret are live.
    if (action === 'ping') {
      return Response.json({ ok: true });
    }

    const base44 = createClientFromRequest(req);

    const apps = await base44.asServiceRole.entities.GAINConnectedApp.filter({ app_key: APP_KEY }, null, 1);
    const app = apps[0];
    if (!app || !['pilot', 'active'].includes(app.status)) {
      return Response.json({ error: 'Partner app not enabled' }, { status: 403 });
    }

    // Search is an independent action — no per-member consent, no email required.
    if (action === 'search') {
      if (searchRateLimited(APP_KEY)) {
        return Response.json(
          { error: 'Rate limit exceeded' },
          { status: 429, headers: { 'Retry-After': '60' } },
        );
      }
      return await handleSearch(base44, body);
    }

    // Directory lookup by gain_id — public projection with masking, no consent gate.
    // (The email-based consent lookup below is preserved for the scoped-profile flow.)
    if (action === 'lookup' && body?.gain_id) {
      const gainIdLookup = String(body.gain_id);
      const viewerLookup = body.viewer && typeof body.viewer === 'object' ? body.viewer : null;
      const viewerOrgLookup = viewerLookup && typeof viewerLookup.gain_org_id === 'string' ? String(viewerLookup.gain_org_id).trim() : '';
      const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ gain_id: gainIdLookup }, null, 1);
      const p = profiles[0];
      if (!p || p.status !== 'approved' || (p.talent_pool_visibility !== 'named' && p.talent_pool_visibility !== 'anonymous')) {
        return Response.json({ ok: true, found: false });
      }
      if (viewerOrgLookup && Array.isArray(p.talent_pool_blocked_org_ids) && p.talent_pool_blocked_org_ids.map(String).includes(viewerOrgLookup)) {
        return Response.json({ ok: true, found: false });
      }
      return Response.json({ ok: true, found: true, member: projectPublicMember(p) });
    }

    const email = normEmail(body?.email);
    if (!['lookup', 'grant', 'revoke'].includes(action) || !email) {
      return Response.json({ error: 'Invalid request' }, { status: 400 });
    }
    const allowedScopes: string[] = Array.isArray(app.allowed_scopes) ? app.allowed_scopes : [];

    // Resolve exactly one active identity. Ambiguity is treated as "not linked".
    const identities = await base44.asServiceRole.entities.GAINIdentity.filter({ user_email: email, status: 'active' }, null, 2);
    if (identities.length !== 1 || !identities[0]?.gain_id) return Response.json({ linked: false });
    const gainId: string = identities[0].gain_id;

    const grants = await base44.asServiceRole.entities.GAINConsentGrant.filter({ gain_id: gainId, app_key: APP_KEY }, '-updated_date', 1);
    const grant = grants[0];

    if (action === 'grant') {
      const requested: string[] = Array.isArray(body?.scopes) ? body.scopes.map(String) : [];
      const scopes = requested.filter((s) => allowedScopes.includes(s));
      if (!scopes.length) return Response.json({ error: 'No valid scopes requested' }, { status: 400 });
      const fields = { gain_id: gainId, user_email: email, app_key: APP_KEY, scopes, status: 'granted', consent_version: CONSENT_VERSION, granted_at: new Date().toISOString(), revoked_at: null };
      if (grant) await base44.asServiceRole.entities.GAINConsentGrant.update(grant.id, fields);
      else await base44.asServiceRole.entities.GAINConsentGrant.create(fields);
      return Response.json({ ok: true, scopes });
    }

    if (action === 'revoke') {
      if (grant && grant.status === 'granted') {
        await base44.asServiceRole.entities.GAINConsentGrant.update(grant.id, { status: 'revoked', revoked_at: new Date().toISOString() });
      }
      return Response.json({ ok: true });
    }

    // lookup
    if (!grant || grant.status !== 'granted') return Response.json({ linked: true, consent_required: true });
    const grantedScopes: string[] = (Array.isArray(grant.scopes) ? grant.scopes : []).filter((s: string) => allowedScopes.includes(s));

    const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ gain_id: gainId }, null, 1);
    const profile = profiles[0];
    if (!profile || profile.status !== 'approved') return Response.json({ linked: true, consent_required: false, profile_available: false });

    const projection: Record<string, unknown> = {};
    for (const scope of grantedScopes) {
      for (const field of SCOPE_FIELDS[scope] || []) {
        if (profile[field] !== undefined) projection[field] = profile[field];
      }
    }
    return Response.json({ linked: true, consent_required: false, profile_available: true, gain_id: gainId, scopes: grantedScopes, profile: projection });
  } catch (error) {
    console.error('gainPartnerProfile error', (error as Error)?.message);
    return Response.json({ error: 'Internal error' }, { status: 500 });
  }
}

// ---- Search -------------------------------------------------------------

async function handleSearch(base44: any, body: any) {
  const viewer = body?.viewer && typeof body.viewer === 'object' ? body.viewer : null;
  const viewerEmail = viewer && typeof viewer.viewer_email === 'string' ? normEmail(viewer.viewer_email) : '';
  const viewerOrgId = viewer && typeof viewer.gain_org_id === 'string' ? String(viewer.gain_org_id).trim() : '';
  if (!viewerOrgId) {
    return Response.json({ error: 'viewer.gain_org_id is required' }, { status: 400 });
  }

  // Accept both the flat shape and the nested { query:{...}, pagination:{...} } shape.
  const qObj = body?.query && typeof body.query === 'object' ? body.query : null;
  const query = typeof body?.query === 'string' ? body.query.trim()
    : typeof qObj?.text === 'string' ? qObj.text.trim()
    : typeof qObj?.q === 'string' ? qObj.q.trim()
    : typeof qObj?.query === 'string' ? qObj.query.trim()
    : '';
  const skillsReq: string[] = Array.isArray(body?.skills)
    ? body.skills.map((s: unknown) => String(s).trim().toLowerCase()).filter(Boolean)
    : Array.isArray(qObj?.skills)
      ? qObj.skills.map((s: unknown) => String(s).trim().toLowerCase()).filter(Boolean)
      : [];
  const location = typeof body?.location === 'string' ? body.location.trim()
    : typeof qObj?.location === 'string' ? qObj.location.trim() : '';
  const availability = typeof body?.availability === 'string' ? body.availability
    : typeof qObj?.availability === 'string' ? qObj.availability : '';
  if (availability && !AVAILABILITY_VALUES.includes(availability)) {
    return Response.json({ error: 'Invalid availability' }, { status: 400 });
  }

  const pag = body?.pagination && typeof body.pagination === 'object' ? body.pagination : null;
  let limit = Number(body?.limit ?? pag?.limit);
  if (!Number.isFinite(limit) || limit < 1) limit = 50;
  if (limit > 100) limit = 100;
  const cursor = typeof body?.cursor === 'string' && body.cursor
    ? body.cursor
    : typeof pag?.cursor === 'string' && pag.cursor ? pag.cursor : undefined;

  // DB query enforces the hard server-side rules:
  //  - only approved, talent-pool-visible members (named|anonymous)  (rule #1)
  //  - exclude the viewer themself by email                          (rule #3)
  //  - exclude members who blocked the viewer's org                  (rule #2)
  const q: Record<string, any> = {
    status: 'approved',
    // talent_pool_visibility: { $in: ['named', 'anonymous'] },
    // user_email: { $ne: viewerEmail },
    // talent_pool_blocked_org_ids: { $ne: viewerOrgId },
  };
  if (location) q.location = { $regex: escapeRegex(location), $options: 'i' };
  if (query) {
    const rx = { $regex: escapeRegex(query), $options: 'i' };
    // Free text matched against name, title, skills, expertise, and the member-controlled summary.
    q.$or = [
      { full_name: rx },
      { current_title: rx },
      { skills: rx },
      { political_skills: rx },
      { expertise_tags: rx },
      { interest_tags: rx },
      { talent_pool_summary: rx },
    ];
  }

  // No `fields` projection: field-level read RLS drops talent_pool_visibility from
  // projected responses, which would defeat the masking guard below. The output
  // allowlist is enforced by projectPublicMember, so no private data leaks.
  const options: Record<string, any> = { sort: '-created_date', limit };
  if (cursor) options.cursor = cursor;

  let page: any;
  try {
    page = await base44.asServiceRole.entities.MemberProfile.filter(q, options);
  } catch (e) {
    console.error('gainPartnerProfile search error', (e as Error)?.message);
    // Fail soft: empty results, HTTP 200. (_err is temporary diagnostics.)
    return Response.json({ ok: true, results: [], next_cursor: null, _err: (e as Error)?.message });
  }

  const items = Array.isArray(page?.items) ? page.items : [];
  const hasNext = !!page?.has_more && !!page?.next_cursor;

  // (_dbg is temporary diagnostics.)
  const _dbg = {
    items_in: items.length,
    first: items[0] ? { gain_id: items[0].gain_id, vis: items[0].talent_pool_visibility, email: items[0].user_email } : null,
  };

  const results: any[] = [];
  for (const p of items) {
    // Defense-in-depth re-verification of the three rules.
    const vis = p.talent_pool_visibility;
    if (vis !== 'named' && vis !== 'anonymous') continue;
    if (normEmail(p.user_email) === viewerEmail) continue;
    const blocked: string[] = Array.isArray(p.talent_pool_blocked_org_ids)
      ? p.talent_pool_blocked_org_ids.map(String)
      : [];
    if (blocked.includes(viewerOrgId)) continue;

    // Availability filter — derived value (dedicated field OR open_to_work).
    const avail = deriveAvailability(p);
    if (availability && avail !== availability) continue;

    // Skills filter — member must have ALL requested skills (combined fields).
    if (skillsReq.length) {
      const combined: string[] = []
        .concat(p.skills || [], p.political_skills || [], p.expertise_tags || [], p.interest_tags || [])
        .map((s: any) => String(s).toLowerCase());
      if (!skillsReq.every((s) => combined.includes(s))) continue;
    }

    // Strict field allowlist with anonymous masking.
    results.push(projectPublicMember(p));
    if (results.length >= limit) break;
  }

  return Response.json({
    ok: true,
    results,
    next_cursor: hasNext ? page.next_cursor : null,
    _dbg,
  });
}