import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { MEMBERSHIP_TIERS } from '../../shared/membershipTiers.ts';
import { countOrgJobPublishes12m } from '../../shared/fairUse.ts';

// Admin-only: returns organizations currently carrying a fair-use review flag,
// each with a fresh trailing-12-month publish count and their tier's limit.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const flagged = await base44.asServiceRole.entities.Organization.filter(
      { fair_use_flagged_at: { $exists: true } },
      { sort: '-fair_use_flagged_at', limit: 200 }
    );

    const rows = await Promise.all(flagged.map(async (org) => {
      const tier = org.membership_plan ? MEMBERSHIP_TIERS[org.membership_plan] : null;
      const count = await countOrgJobPublishes12m(base44, org.id);
      return {
        org_id: org.id,
        org_name: org.org_name,
        membership_plan: org.membership_plan,
        fair_use_posts: tier ? tier.fair_use_posts : null,
        posts_12m: count,
        fair_use_flagged_at: org.fair_use_flagged_at,
        fair_use_flag_reason: org.fair_use_flag_reason,
      };
    }));

    return Response.json({ success: true, count: rows.length, rows });
  } catch (error) {
    return Response.json({ error: error?.message || 'Unable to list fair-use flags' }, { status: 500 });
  }
}