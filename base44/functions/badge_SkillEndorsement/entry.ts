import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
async function awardBadge(base44, userEmail) {
  if (!userEmail) return false;
  const existing = await base44.asServiceRole.entities.Badge.filter({ user_email: userEmail, badge_name: 'Skill Magnet' });
  if (existing.length) return false;
  await base44.asServiceRole.entities.Badge.create({ user_email: userEmail, badge_name: 'Skill Magnet', badge_icon: '🧲', category: 'skill_achievement', description: 'Your peers recognize your skills.', status: 'pending', earned_at: new Date().toISOString() });
  await base44.asServiceRole.entities.Notification.create({ user_email: userEmail, type: 'badge', title: 'You earned a new badge!', message: "You earned the 'Skill Magnet' badge. Your peers recognize your skills.", link: `/member/${encodeURIComponent(userEmail)}`, is_read: false, actor_name: 'System', actor_avatar: '🧲' });
  return true;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const payload = await req.json().catch(() => ({}));
    const endorsementId = payload?.event?.entity_id || payload?.data?.id;
    if (!endorsementId) return Response.json({ success: true, skipped: 'missing_endorsement_id' });
    const endorsement = await base44.asServiceRole.entities.SkillEndorsement.get(endorsementId).catch(() => null);
    const userEmail = endorsement?.endorsed_user_email || endorsement?.recipient_email;
    if (!userEmail) return Response.json({ success: true, skipped: 'endorsement_not_found' });
    const endorsements = await base44.asServiceRole.entities.SkillEndorsement.filter({ endorsed_user_email: userEmail });
    if (endorsements.length >= 3) await awardBadge(base44, userEmail);
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error?.message || 'Unable to process endorsement badge' }, { status: 500 });
  }
});
