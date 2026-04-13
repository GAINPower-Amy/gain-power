import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

function matchesFilters(job, alert) {
  if (alert.location_type && job.location_type !== alert.location_type) return false;
  if (alert.employment_type && job.employment_type !== alert.employment_type) return false;
  if (alert.job_function && job.job_function !== alert.job_function) return false;
  if (alert.organization_type && job.organization_type !== alert.organization_type) return false;
  
  if (alert.salary_filter) {
    const from = parseFloat(job.salary_range_from) || 0;
    if (alert.salary_filter === "under_50k" && (from === 0 || from >= 50000)) return false;
    if (alert.salary_filter === "50k_100k" && (from < 50000 || from > 100000)) return false;
    if (alert.salary_filter === "100k_150k" && (from < 100000 || from > 150000)) return false;
    if (alert.salary_filter === "over_150k" && from <= 150000) return false;
  }

  if (alert.keyword) {
    const q = alert.keyword.toLowerCase();
    const titleMatch = job.title?.toLowerCase().includes(q);
    const orgMatch = job.org_name?.toLowerCase().includes(q);
    const locMatch = job.location_text?.toLowerCase().includes(q);
    if (!titleMatch && !orgMatch && !locMatch) return false;
  }

  return true;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json();

    // Ensure only admins/system can invoke this directly, or it's a webhook
    // This is typically called by an automation
    
    // For instant alerts, payload should have event and data (the new Job)
    if (payload.event && payload.event.type === 'create' && payload.event.entity_name === 'Job') {
      const job = payload.data;
      if (!job || job.status !== 'published') {
        return Response.json({ status: 'skipped', reason: 'Job not published' });
      }

      // Fetch all active instant alerts
      const alerts = await base44.asServiceRole.entities.JobAlertSubscription.filter({
        frequency: 'instant',
        status: 'active'
      });

      let emailsSent = 0;
      for (const alert of alerts) {
        if (matchesFilters(job, alert)) {
          const emailBody = `
            <h2>New Job Alert: ${job.title}</h2>
            <p><strong>Organization:</strong> ${job.org_name}</p>
            <p><strong>Location:</strong> ${job.location_text || job.location_type}</p>
            <p><strong>Type:</strong> ${job.employment_type?.replace('_', ' ')}</p>
            <br/>
            <p><a href="https://${req.headers.get("host")}/job/${job.slug || ''}?id=${job.id}">View Job & Apply</a></p>
          `;

          await base44.asServiceRole.integrations.Core.SendEmail({
            to: alert.user_email,
            subject: `New Job Match: ${job.title} at ${job.org_name}`,
            body: emailBody
          });
          emailsSent++;
        }
      }

      return Response.json({ status: 'success', emailsSent });
    }

    return Response.json({ status: 'ignored' });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});