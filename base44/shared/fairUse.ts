import { MEMBERSHIP_TIERS } from './membershipTiers.ts';

// Count an org's job postings in the trailing 12 months (created_date based).
// Used for fair-use REVIEW ONLY — it never blocks posting.
export async function countOrgJobPublishes12m(base44: any, orgId: string): Promise<number> {
  const since = new Date(Date.now() - 365 * 86400000).toISOString();
  try {
    return await base44.asServiceRole.entities.Job.count({
      org_id: orgId,
      created_date: { $gte: since },
    });
  } catch {
    return 0;
  }
}

// Evaluate the fair-use review signal for an org. Returns null when the org's
// tier is unlimited or unknown (no flag). Otherwise returns whether the trailing
// 12-month publish count exceeds the tier's fair_use_posts and the reason text.
export async function evaluateFairUse(
  base44: any,
  org: { id: string; membership_plan?: string }
): Promise<{ exceeded: boolean; count: number; limit: number | null; reason: string | null } | null> {
  const tier = org.membership_plan ? MEMBERSHIP_TIERS[org.membership_plan] : null;
  if (!tier || tier.fair_use_posts === null) return null;
  const count = await countOrgJobPublishes12m(base44, org.id);
  if (count <= tier.fair_use_posts) {
    return { exceeded: false, count, limit: tier.fair_use_posts, reason: null };
  }
  const reason = `${count} posts in 12 months vs ${tier.fair_use_posts} fair use (${tier.id})`;
  return { exceeded: true, count, limit: tier.fair_use_posts, reason };
}