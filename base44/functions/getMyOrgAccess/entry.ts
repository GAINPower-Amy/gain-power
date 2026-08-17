import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const normalize = (value: unknown) => String(value || '').trim().toLowerCase();
const ADMIN_ROLES = new Set(['primary_admin', 'owner', 'admin']);
const EDIT_ROLES = new Set(['primary_admin', 'owner', 'admin', 'editor']);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const orgId = String(body.org_id || '').trim();
    if (!orgId) return Response.json({ error: 'org_id is required' }, { status: 400 });

    if (user.role === 'admin') {
      return Response.json({
        success: true,
        access: {
          org_id: orgId,
          is_gain_admin: true,
          membership: null,
          role: 'gain_admin',
          can_view_private: true,
          can_edit: true,
          can_admin: true,
          can_bill: true,
        },
      });
    }

    let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
    if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
    const identity = identities[0];
    if (!identity?.gain_id) return Response.json({ error: 'GAIN identity not initialized' }, { status: 409 });

    const verifiedEmails = await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, status: 'verified' });
    const identityEmails = Array.from(new Set([
      identity.user_email,
      user.email,
      ...verifiedEmails.map((v: any) => v.email),
    ].map(normalize).filter(Boolean)));

    const byGain = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, gain_id: identity.gain_id });
    const byAuth = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, auth_user_ids: user.id });
    const byEmailGroups = await Promise.all(identityEmails.map((email) => base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, user_email: email })));

    const candidates = [...byGain, ...byAuth, ...byEmailGroups.flat()];
    const membership = candidates[0] || null;

    if (membership) {
      const authUserIds = Array.from(new Set([...(identity.auth_user_ids || []), ...(membership.auth_user_ids || []), user.id].filter(Boolean)));
      const patch: Record<string, unknown> = {};
      if (membership.gain_id !== identity.gain_id) patch.gain_id = identity.gain_id;
      if (JSON.stringify(membership.auth_user_ids || []) !== JSON.stringify(authUserIds)) patch.auth_user_ids = authUserIds;
      if (membership.org_role === 'owner') patch.org_role = 'primary_admin';
      if (Object.keys(patch).length) {
        await base44.asServiceRole.entities.OrgMembership.update(membership.id, patch);
        Object.assign(membership, patch);
      }
    }

    const role = membership?.org_role || null;
    return Response.json({
      success: true,
      gain_id: identity.gain_id,
      access: {
        org_id: orgId,
        is_gain_admin: false,
        membership,
        role,
        can_view_private: !!membership,
        can_edit: EDIT_ROLES.has(role),
        can_admin: ADMIN_ROLES.has(role),
        can_bill: ADMIN_ROLES.has(role),
      },
    });
  } catch (error) {
    console.error('getMyOrgAccess error:', error);
    return Response.json({ error: error?.message || 'Unable to resolve organization access' }, { status: 500 });
  }
});