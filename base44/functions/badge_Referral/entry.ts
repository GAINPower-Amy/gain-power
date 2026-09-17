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
    const referralId = payload?.event?.entity_id || payload?.data?.id;
    if (!referralId) return Response.json({ success: true, skipped: 'missing_referral_id' });
    const referral = await base44.asServiceRole.entities.Referral.get(referralId).catch(() => null);
    if (!referral?.referrer_email || referral.status !== 'approved') return Response.json({ success: true, skipped: 'referral_not_approved' });

    await awardBadge(base44, referral.referrer_email, 'Recruiter', '📣', 'community_contribution', 'You brought someone new into the movement.');
    const approvedReferrals = await base44.asServiceRole.entities.Referral.filter({ referrer_email: referral.referrer_email, status: 'approved' });
    if (approvedReferrals.length >= 5) {
      await awardBadge(base44, referral.referrer_email, 'Movement Builder', '🏗️', 'leadership', "You've recruited 5 people into GAIN Power. The movement is stronger because of you.");
    }
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error?.message || 'Unable to process referral badge' }, { status: 500 });
  }
});
