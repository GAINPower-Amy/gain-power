// Shared employer → Organization matching used by the Career Center sync,
// the DNC spider, and the backfill function. Find-or-create: if a canonical
// Organization already shares the exact normalized name, link to it;
// otherwise create a minimal stub org (approved + unlisted so the employer
// link resolves to a real, viewable org profile page, but unverified and
// flagged is_beta so admins can enrich or remove it). Ambiguous (2+) matches
// are never auto-linked — they're left for admin review.

export function normalizeOrgName(value: unknown): string {
  return String(value || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

export function buildOrgNameIndex(orgs: any[]): Map<string, any[]> {
  const map = new Map<string, any[]>();
  for (const org of orgs) {
    const key = normalizeOrgName(org.org_name);
    if (!key) continue;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(org);
  }
  return map;
}

// Pull the hostname out of a URL; empty when there is none.
export function domainFromUrl(value: unknown): string {
  const raw = String(value || '').trim();
  if (!raw) return '';
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    return url.hostname.replace(/^www\./i, '').toLowerCase();
  } catch {
    return '';
  }
}

// Returns { org, created }. When 2+ existing orgs share the normalized name,
// returns { org: null, created: false } so the caller can skip (admin review).
// A confirmed website domain is REQUIRED to create a company: employer names
// alone are ambiguous, so a name with no domain is left unlinked for admin
// review instead of inventing an organization.
export async function findOrCreateOrgByEmployerName(
  base44: any,
  employerName: string,
  orgsByNormalizedName: Map<string, any[]>,
  websiteUrl?: string
): Promise<{ org: any | null; created: boolean }> {
  const normalized = normalizeOrgName(employerName);
  if (!normalized) throw new Error('employer name is required');

  const candidates = orgsByNormalizedName.get(normalized) || [];
  if (candidates.length === 1) return { org: candidates[0], created: false };
  if (candidates.length > 1) return { org: null, created: false };

  const domain = domainFromUrl(websiteUrl);
  if (!domain) return { org: null, created: false };

  const org = await base44.asServiceRole.entities.Organization.create({
    org_name: employerName,
    org_type: 'other',
    website: `https://${domain}`,
    status: 'approved',
    listing_status: 'unlisted',
    claim_status: 'unclaimed',
    organization_status: 'unknown',
    verification_status: 'unverified',
    is_beta: true
  });
  orgsByNormalizedName.set(normalized, [org]); // cache for the rest of this run
  return { org, created: true };
}