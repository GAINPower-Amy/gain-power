import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id || !user?.email) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const { experience_level, here_to, skills, skip = false } = await req.json();
    const identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
    const identity = identities[0] || (await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id }))[0];
    if (!identity?.gain_id) return Response.json({ error: 'Could not resolve your GAIN identity' }, { status: 409 });

    const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ gain_id: identity.gain_id });
    const profile = profiles[0];
    if (!profile) return Response.json({ error: 'Member profile was not created' }, { status: 409 });

    const patch: Record<string, unknown> = {};
    if (experience_level) patch.experience_level = experience_level;
    if (Array.isArray(here_to)) patch.here_to = here_to;
    if (Array.isArray(skills)) patch.skills = skills;

    if (!skip) {
      patch.onboarding_complete = true;
      patch.onboarding_completed_at = new Date().toISOString();
    }

    await base44.asServiceRole.entities.MemberProfile.update(profile.id, patch);
    return Response.json({ success: true, profile: { ...profile, ...patch } });
  } catch (error) {
    console.error('saveMyOnboarding error:', error);
    return Response.json({ error: error?.message || 'Unable to save onboarding' }, { status: 500 });
  }
});