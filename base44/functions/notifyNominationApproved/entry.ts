import { createClientFromRequest } from 'npm:@base44/sdk@0.8.26';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const { event, data } = await req.json();
    const nominationId = event?.entity_id || data?.id;
    if (!nominationId) return Response.json({ success: true, skipped: 'missing_nomination_id' });

    const nomination = await base44.asServiceRole.entities.AwardNomination.get(nominationId).catch(() => null);
    if (!nomination?.nominee_email || nomination.status !== 'approved' || nomination.automation_notified_at) {
      return Response.json({ success: true, skipped: 'not_approved_or_already_processed' });
    }

    await base44.asServiceRole.entities.Notification.create({
      user_email: nomination.nominee_email,
      type: "award",
      title: "You've been nominated!",
      message: "You've been nominated for a Powerful IDEA Award!",
      link: "/Awards"
    });
    await base44.asServiceRole.entities.AwardNomination.update(nomination.id, {
      automation_notified_at: new Date().toISOString()
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});