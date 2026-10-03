import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const normalize = (value: unknown) => String(value || '').trim().toLowerCase();

// These fields are GAIN-internal or payment-provider identifiers. They must never
// be returned to organization managers merely because they manage the page.
const ADMIN_ONLY_ORG_FIELDS = new Set([
  'claimed_by_gain_id', 'claimed_by_email',
  'stripe_customer_id', 'stripe_subscription_id',
  'crm_status', 'crm_account_owner', 'crm_tags', 'engagement_score',
  'lifetime_value', 'total_spend',
  'fair_use_flagged_at', 'fair_use_flag_reason',
]);

const projectManagerOrganization = (org: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(org || {}).filter(([key]) => !ADMIN_ONLY_ORG_FIELDS.has(key)));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Authentication required' }, { status: 401 });

    let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
    if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
    const identity = identities[0];
    if (!identity?.gain_id) return Response.json({ error: 'GAIN identity not initialized' }, { status: 409 });

    const byGain = await base44.asServiceRole.entities.OrgMembership.filter({ gain_id: identity.gain_id });
    const byAuth = await base44.asServiceRole.entities.OrgMembership.filter({ auth_user_ids: user.id });
    const verifiedEmails = await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, status: 'verified' });
    const identityEmails = Array.from(new Set([identity.user_email, user.email, ...verifiedEmails.map((v: any) => v.email)].map(normalize).filter(Boolean)));
    const byEmailGroups = await Promise.all(identityEmails.map((email) => base44.asServiceRole.entities.OrgMembership.filter({ user_email: email })));

    const deduped = new Map<string, any>();
    [...byGain, ...byAuth, ...byEmailGroups.flat()].forEach((m: any) => deduped.set(m.id, m));
    const memberships = Array.from(deduped.values());

    // Backfill legacy membership rows to the canonical identity during normal use.
    for (const membership of memberships) {
      const patch: Record<string, unknown> = {};
      if (membership.gain_id !== identity.gain_id) patch.gain_id = identity.gain_id;
      const authIds = Array.from(new Set([...(membership.auth_user_ids || []), ...(identity.auth_user_ids || []), user.id].filter(Boolean)));
      if (JSON.stringify(authIds) !== JSON.stringify(membership.auth_user_ids || [])) patch.auth_user_ids = authIds;
      if (membership.org_role === 'owner') patch.org_role = 'primary_admin';
      if (Object.keys(patch).length) await base44.asServiceRole.entities.OrgMembership.update(membership.id, patch);
      Object.assign(membership, patch);
    }

    const organizations = [];
    for (const membership of memberships) {
      const org = await base44.asServiceRole.entities.Organization.get(membership.org_id).catch(() => null);
      if (org) organizations.push({ organization: projectManagerOrganization(org), membership });
    }

    return Response.json({
      success: true,
      identity: { gain_id: identity.gain_id },
      organizations,
    });
  } catch (error) {
    console.error('getMyOrganizations error:', error);
    return Response.json({ error: error?.message || 'Unable to load organizations' }, { status: 500 });
  }
});