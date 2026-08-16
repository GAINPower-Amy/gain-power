import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id || !user?.email) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const { experience_level, here_to, skills, skip = false } = await req.json();
    const reconciled = await base44.functions.invoke('reconcileUserIdentity', {});
    const payload = reconciled?.data || reconciled;
    const gainId = payload?.identity?.gain_id;
    if (!gainId) return Response.json({ error: 'Could not resolve your GAIN identity' }, { status: 409 });

    const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ gain_id: gainId });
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