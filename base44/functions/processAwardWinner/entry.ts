import { createClientFromRequest } from 'npm:@base44/sdk@0.8.26';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const { event, data } = await req.json();
    const winnerId = event?.entity_id || data?.id;
    if (!winnerId) return Response.json({ success: true, skipped: 'missing_winner_id' });

    const winner = await base44.asServiceRole.entities.AwardWinner.get(winnerId).catch(() => null);
    if (!winner?.nominee_email || winner.placement !== "winner") {
      return Response.json({ success: true, skipped: 'not_canonical_winner' });
    }

    // The badge doubles as the idempotency marker: only the first valid processing
    // sends the winner notification.
    const badges = await base44.asServiceRole.entities.Badge.filter({ user_email: winner.nominee_email, badge_name: "IDEA Award Winner" });
    if (badges.length === 0) {
      await base44.asServiceRole.entities.Badge.create({
        user_email: winner.nominee_email,
        badge_name: "IDEA Award Winner",
        badge_icon: "🏆",
        category: "skill_achievement",
        description: "Winner of a Powerful IDEA Award."
      });
      await base44.asServiceRole.entities.Notification.create({
        user_email: winner.nominee_email,
        type: "award",
        title: "You won a Powerful IDEA Award!",
        message: "You won a Powerful IDEA Award! Congratulations.",
        link: "/AwardWinners"
      });
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});