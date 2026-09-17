import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
async function awardBadge(base44, userEmail, name, icon, category, description) {
  if (!userEmail) return false;
  const existing = await base44.asServiceRole.entities.Badge.filter({ user_email: userEmail, badge_name: name });
  if (existing.length) return false;
  await base44.asServiceRole.entities.Badge.create({ user_email: userEmail, badge_name: name, badge_icon: icon, category, description, status: 'pending', earned_at: new Date().toISOString() });
  await base44.asServiceRole.entities.Notification.create({ user_email: userEmail, type: 'badge', title: 'You earned a new badge!', message: `You earned the '${name}' badge. ${description}`, link: `/member/${encodeURIComponent(userEmail)}`, is_read: false, actor_name: 'System', actor_avatar: icon });
  return true;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const payload = await req.json().catch(() => ({}));
    const profileId = payload?.event?.entity_id || payload?.data?.id;
    if (!profileId) return Response.json({ success: true, skipped: 'missing_profile_id' });
    const profile = await base44.asServiceRole.entities.MemberProfile.get(profileId).catch(() => null);
    if (!profile?.user_email) return Response.json({ success: true, skipped: 'profile_not_found' });

    if (profile.status === 'approved') {
      await awardBadge(base44, profile.user_email, 'Welcome to the Movement', '⭐', 'program_completion', "You're officially part of the GAIN Power community.");
    }
    if (profile.headshot && profile.bio && profile.current_title && profile.current_employer && profile.linkedin_url && profile.skills?.length && profile.location) {
      await awardBadge(base44, profile.user_email, 'Profile Complete', '✅', 'skill_achievement', 'Your profile is fully set up and ready to be found.');
    }
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error?.message || 'Unable to process member badge' }, { status: 500 });
  }
});
