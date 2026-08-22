import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const normalize = (value: unknown) => String(value || '').trim().toLowerCase();
const ADMIN_ROLES = new Set(['primary_admin', 'owner', 'admin']);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const relationshipId = String(body.relationship_id || '').trim();
    const value = body.is_verified;
    if (!relationshipId || typeof value !== 'boolean') {
      return Response.json({ error: 'relationship_id and boolean is_verified are required' }, { status: 400 });
    }

    const relationship = await base44.asServiceRole.entities.PersonOrganizationRelationship.get(relationshipId);
    if (!relationship?.id || !relationship?.org_id) {
      return Response.json({ error: 'Relationship not found' }, { status: 404 });
    }

    let authorized = user.role === 'admin';

    if (!authorized) {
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

      const byGain = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: relationship.org_id, gain_id: identity.gain_id });
      const byAuth = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: relationship.org_id, auth_user_ids: user.id });
      const byEmailGroups = await Promise.all(identityEmails.map((email) => base44.asServiceRole.entities.OrgMembership.filter({ org_id: relationship.org_id, user_email: email })));
      const membership = [...byGain, ...byAuth, ...byEmailGroups.flat()][0] || null;
      authorized = !!membership && ADMIN_ROLES.has(membership.org_role);
    }

    if (!authorized) return Response.json({ error: 'Forbidden' }, { status: 403 });

    await base44.asServiceRole.entities.PersonOrganizationRelationship.update(relationshipId, { is_verified: value });
    return Response.json({ success: true, relationship_id: relationshipId, is_verified: value });
  } catch (error) {
    console.error('setOrgRelationshipVerification error:', error);
    return Response.json({ error: error?.message || 'Unable to update relationship verification' }, { status: 500 });
  }
});
