import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayISO = today.toISOString();

    const [recentEvents, activeJobs] = await Promise.all([
      base44.asServiceRole.entities.OrgAnalyticsEvent.filter({ created_date: { $gte: todayISO } }, '-created_date', 200),
      base44.asServiceRole.entities.Job.filter({ status: 'published' }, '-published_at', 200)
    ]);

    const signals = {};
    for (const event of recentEvents) {
      if (!signals[event.org_id]) signals[event.org_id] = { views_today: 0, website_clicks_today: 0 };
      signals[event.org_id].views_today++;
      if (event.event_type === 'website_click') signals[event.org_id].website_clicks_today++;
    }

    for (const job of activeJobs) {
      if (!job.org_id) continue;
      if (!signals[job.org_id]) signals[job.org_id] = { views_today: 0, website_clicks_today: 0 };
      signals[job.org_id].active_jobs = (signals[job.org_id].active_jobs || 0) + 1;
    }

    for (const s of Object.values(signals)) {
      s.is_hiring = (s.active_jobs || 0) > 0;
      s.has_recent_views = s.views_today > 0;
    }

    return Response.json({ signals });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});