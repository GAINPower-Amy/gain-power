import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    // Fetch all job_view analytics events (service role bypasses RLS)
    const viewEvents = await base44.asServiceRole.entities.OrgAnalyticsEvent.filter(
      { event_type: 'job_view' },
      '-created_date',
      5000
    );

    // Fetch all jobs to build a lookup map (target_id -> job_function)
    const jobs = await base44.asServiceRole.entities.Job.list('-created_date', 2000);
    const jobMap = new Map(jobs.map((j) => [j.id, j]));

    // Aggregate views by job category (job_function, fall back to "Uncategorized")
    const categoryCounts = {};
    let unmatched = 0;
    for (const event of viewEvents) {
      const job = jobMap.get(event.target_id);
      if (!job) {
        unmatched++;
        continue;
      }
      const category = job.job_function || 'Uncategorized';
      categoryCounts[category] = (categoryCounts[category] || 0) + 1;
    }

    // Sort by views descending
    const categories = Object.entries(categoryCounts)
      .map(([category, views]) => ({ category, views }))
      .sort((a, b) => b.views - a.views);

    return Response.json({
      categories,
      totalViews: viewEvents.length,
      unmatched,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});