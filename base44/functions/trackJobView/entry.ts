import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { job_id, event_type } = await req.json();
    if (!job_id) return Response.json({ error: 'Missing job_id' }, { status: 400 });

    const job = await base44.asServiceRole.entities.Job.get(String(job_id)).catch(() => null);
    if (!job || job.status !== 'published' || !job.org_id) {
      return Response.json({ success: true, skipped: 'job_not_public' });
    }
    const normalizedEventType = event_type === 'job_apply_click' ? 'job_apply_click' : 'job_view';
    const ip = (req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown').split(',')[0].trim();
    const identifier = `${job.id}:${normalizedEventType}`;
    const prior = await base44.asServiceRole.entities.PublicRequestLog.filter({ request_type: 'job_view', ip_address: ip });
    const duplicate = prior.some((row) => row.identifier === identifier && new Date(row.created_date) > new Date(Date.now() - 10 * 60 * 1000));
    if (duplicate) return Response.json({ success: true, deduped: true });
    await base44.asServiceRole.entities.PublicRequestLog.create({ request_type: 'job_view', ip_address: ip, identifier, blocked: false });

    // Capture user email if authenticated (logged-out views still count)
    let user_email = null;
    try {
      const user = await base44.auth.me();
      user_email = user?.email;
    } catch {
      // Not authenticated — record anonymous view
    }

    await base44.asServiceRole.entities.OrgAnalyticsEvent.create({
      org_id: job.org_id,
      event_type: normalizedEventType,
      target_id: job.id,
      user_email,
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});