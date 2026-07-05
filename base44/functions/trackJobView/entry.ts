import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { job_id, org_id, event_type } = await req.json();
    if (!job_id) return Response.json({ error: 'Missing job_id' }, { status: 400 });

    // Capture user email if authenticated (logged-out views still count)
    let user_email = null;
    try {
      const user = await base44.auth.me();
      user_email = user?.email;
    } catch {
      // Not authenticated — record anonymous view
    }

    await base44.asServiceRole.entities.OrgAnalyticsEvent.create({
      org_id: org_id || null,
      event_type: event_type || 'job_view',
      target_id: job_id,
      user_email,
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});