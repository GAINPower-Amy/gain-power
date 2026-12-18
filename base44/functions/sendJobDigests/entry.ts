import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { escapeHtml } from '../../shared/security.ts';
import { matchesSalaryBucket } from '../../shared/jobPay.ts';

function matchesFilters(job, alert) {
  if (alert.location_type && job.location_type !== alert.location_type) return false;
  if (alert.employment_type && job.employment_type !== alert.employment_type) return false;
  if (alert.job_function && job.job_function !== alert.job_function) return false;
  if (alert.organization_type && job.organization_type !== alert.organization_type) return false;
  
  // Same yearly-equivalent pay rule as the job board's salary filter.
  if (alert.salary_filter && !matchesSalaryBucket(job, alert.salary_filter)) return false;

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
    const payload = await req.json().catch(() => ({}));
    
    // Determine period from automation name or args
    let period = "daily";
    if (payload.automation?.name?.toLowerCase().includes("weekly")) {
      period = "weekly";
    }

    const systemKey = null; // scheduled runs authenticate as an admin session
    const suppliedKey = req.headers.get('x-gain-system-key');
    let user = null;
    try { user = await base44.auth.me(); } catch (_) {}
    const isAdmin = user?.role === 'admin';
    const isSystem = !!systemKey && suppliedKey === systemKey;
    if (!isAdmin && !isSystem) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const dateThreshold = new Date();
    if (period === 'weekly') {
      dateThreshold.setDate(dateThreshold.getDate() - 7);
    } else {
      dateThreshold.setDate(dateThreshold.getDate() - 1);
    }

    // Fetch jobs created/published in the last period
    const recentJobs = await base44.asServiceRole.entities.Job.filter({
      status: 'published'
    }, "-published_at", 200);

    const relevantJobs = recentJobs.filter(j => new Date(j.published_at || j.created_date) >= dateThreshold);

    if (relevantJobs.length === 0) {
      return Response.json({ status: 'success', message: 'No new jobs to send' });
    }

    // Fetch active subscriptions for this period
    const alerts = await base44.asServiceRole.entities.JobAlertSubscription.filter({
      frequency: period,
      status: 'active'
    });

    let emailsSent = 0;
    for (const alert of alerts) {
      const matchedJobs = relevantJobs.filter(j => matchesFilters(j, alert));

      if (matchedJobs.length > 0) {
        const safeHost = escapeHtml((req.headers.get('host') || 'gainpower.org').replace(/[^a-zA-Z0-9.\-:]/g, ''));
        const e = (v) => escapeHtml(v);
        let jobListHtml = matchedJobs.map(j => `
          <div style="margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px solid #eee;">
            <h3 style="margin:0 0 5px 0;"><a href="https://${safeHost}/job/${e(j.slug || '')}?id=${e(j.id)}">${e(j.title)}</a></h3>
            <p style="margin:0; color:#666;">${e(j.org_name)} — ${e(j.location_text || j.location_type || '')}</p>
          </div>
        `).join("");

        const emailBody = `
          <h2>Your ${period === 'weekly' ? 'Weekly' : 'Daily'} Job Digest</h2>
          <p>We found <strong>${matchedJobs.length}</strong> new jobs matching your alert criteria.</p>
          <div style="margin-top: 20px;">
            ${jobListHtml}
          </div>
          <p>View more jobs at <a href="https://${safeHost}/Jobs">GAIN Power Jobs</a>.</p>
        `;

        await base44.asServiceRole.integrations.Core.SendEmail({
          to: alert.user_email,
          subject: `${matchedJobs.length} New Jobs on GAIN Power`,
          body: emailBody
        });
        emailsSent++;
      }
    }

    return Response.json({ status: 'success', period, emailsSent });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});