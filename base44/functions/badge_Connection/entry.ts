import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
async function awardBadge(base44, userEmail) {
  if (!userEmail) return false;
  const existing = await base44.asServiceRole.entities.Badge.filter({ user_email: userEmail, badge_name: 'Connector' });
  if (existing.length) return false;
  await base44.asServiceRole.entities.Badge.create({
    user_email: userEmail,
    badge_name: 'Connector',
    badge_icon: '🤝',
    category: 'community_contribution',
    description: 'You made your first connection on GAIN Power.',
    status: 'pending',
    earned_at: new Date().toISOString()
  });
  await base44.asServiceRole.entities.Notification.create({
    user_email: userEmail,
    type: 'badge',
    title: 'You earned a new badge!',
    message: "You earned the 'Connector' badge. You made your first connection on GAIN Power.",
    link: `/member/${encodeURIComponent(userEmail)}`,
    is_read: false,
    actor_name: 'System',
    actor_avatar: '🤝'
  });
  return true;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const payload = await req.json().catch(() => ({}));
    const connectionId = payload?.event?.entity_id || payload?.data?.id;
    if (!connectionId) return Response.json({ success: true, skipped: 'missing_connection_id' });

    // Treat the request body only as a pointer. Authorization facts come from the stored record.
    const connection = await base44.asServiceRole.entities.Connection.get(connectionId).catch(() => null);
    if (!connection || connection.status !== 'accepted') {
      return Response.json({ success: true, skipped: 'connection_not_accepted' });
    }

    await awardBadge(base44, connection.requester_email);
    await awardBadge(base44, connection.recipient_email);
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error?.message || 'Unable to process connection badge' }, { status: 500 });
  }
});
