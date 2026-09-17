import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
async function awardBadge(base44, userEmail) {
  if (!userEmail) return false;
  const existing = await base44.asServiceRole.entities.Badge.filter({ user_email: userEmail, badge_name: 'Event Goer' });
  if (existing.length) return false;
  await base44.asServiceRole.entities.Badge.create({ user_email: userEmail, badge_name: 'Event Goer', badge_icon: '🎟️', category: 'program_completion', description: "You showed up. That's how movements are built.", status: 'pending', earned_at: new Date().toISOString() });
  await base44.asServiceRole.entities.Notification.create({ user_email: userEmail, type: 'badge', title: 'You earned a new badge!', message: "You earned the 'Event Goer' badge. You showed up. That's how movements are built.", link: `/member/${encodeURIComponent(userEmail)}`, is_read: false, actor_name: 'System', actor_avatar: '🎟️' });
  return true;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const payload = await req.json().catch(() => ({}));
    const rsvpId = payload?.event?.entity_id || payload?.data?.id;
    if (!rsvpId) return Response.json({ success: true, skipped: 'missing_rsvp_id' });
    const rsvp = await base44.asServiceRole.entities.EventRSVP.get(rsvpId).catch(() => null);
    if (!rsvp?.user_email) return Response.json({ success: true, skipped: 'rsvp_not_found' });
    await awardBadge(base44, rsvp.user_email);
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error?.message || 'Unable to process RSVP badge' }, { status: 500 });
  }
});
