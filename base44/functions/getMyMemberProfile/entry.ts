import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Authentication required' }, { status: 401 });

    let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
    if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
    const identity = identities[0];
    if (!identity?.gain_id) return Response.json({ error: 'GAIN identity not initialized' }, { status: 409 });

    const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ gain_id: identity.gain_id });
    return Response.json({ identity: { gain_id: identity.gain_id, primary_email: identity.user_email }, profile: profiles[0] || null });
  } catch (error) {
    console.error('getMyMemberProfile error:', error);
    return Response.json({ error: error?.message || 'Unable to load profile' }, { status: 500 });
  }
});