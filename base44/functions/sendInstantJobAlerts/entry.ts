import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { escapeHtml } from '../../shared/security.ts';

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

    // Base44 automations run as the user who created the automation. This hook is
    // privileged because it reads alert subscriptions and sends email, so require
    // the automation creator (or a manual caller) to be an authenticated admin.
    let automationUser = null;
    try { automationUser = await base44.auth.me(); } catch (_) {}
    if (automationUser?.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { event, old_data } = await req.json();

    // Triggered by entity workflow on create or update→published. Never trust the
    // caller-provided data snapshot for privileged work; reload the canonical Job.
    const eventType = event?.type;
    const entityName = event?.entity_name;
    const entityId = event?.entity_id;

    if (entityName !== 'Job') return Response.json({ status: 'ignored', reason: 'Not a Job event' });
    if (!entityId) return Response.json({ status: 'skipped', reason: 'Missing Job id' }, { status: 400 });

    const job = await base44.asServiceRole.entities.Job.get(entityId);
    if (!job || job.status !== 'published') {
      return Response.json({ status: 'skipped', reason: 'Job not published' });
    }

    // Avoid re-alerting on updates that didn't change status to published.
    // old_data is the previous record snapshot (sibling of data in the event payload).
    if (eventType === 'update' && old_data?.status === 'published') {
      return Response.json({ status: 'skipped', reason: 'Already was published' });
    }

    const appUrl = 'https://gain-org-link.base44.app';
    const orgSlug = job.org_name ? job.org_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : 'company';
    const dateStr = job.published_at ? job.published_at.split('T')[0] : new Date().toISOString().split('T')[0];
    const jobUrl = job.slug
      ? `${appUrl}/${orgSlug}/${dateStr}/${job.slug}`
      : `${appUrl}/JobDetail?id=${job.id}`;

    const salaryLine = (job.salary_range_from && job.salary_range_to)
      ? `$${Number(job.salary_range_from).toLocaleString()} – $${Number(job.salary_range_to).toLocaleString()}${job.pay_type === 'hourly' ? '/hr' : '/yr'}`
      : job.compensation_range || null;

    // Fetch all active instant alerts
    const alerts = await base44.asServiceRole.entities.JobAlertSubscription.filter({
      frequency: 'instant',
      status: 'active'
    });

    let emailsSent = 0;
    for (const alert of alerts) {
      if (!matchesFilters(job, alert)) continue;

      const e = (v) => escapeHtml(v);
      const emailBody = `
        <div style="font-family: sans-serif; max-width: 580px; margin: 0 auto; color: #111;">
          <div style="background: #111; padding: 20px 28px; border-radius: 8px 8px 0 0;">
            <p style="color: #bffa30; font-size: 13px; font-weight: 700; letter-spacing: 1px; margin: 0; text-transform: uppercase;">GAIN Power · Job Alert</p>
          </div>
          <div style="border: 1px solid #e5e7eb; border-top: none; padding: 28px; border-radius: 0 0 8px 8px;">
            <h2 style="margin: 0 0 4px; font-size: 22px;">${e(job.title)}</h2>
            <p style="margin: 0 0 20px; color: #555; font-size: 15px;">${e(job.org_name || '')}</p>

            <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
              ${job.location_type ? `<tr><td style="padding: 6px 0; color:#888; font-size:13px; width:140px;">Location Type</td><td style="padding:6px 0; font-size:14px; font-weight:600;">${e(job.location_type.replace('_', '-'))}</td></tr>` : ''}
              ${job.location_text ? `<tr><td style="padding: 6px 0; color:#888; font-size:13px;">Location</td><td style="padding:6px 0; font-size:14px; font-weight:600;">${e(job.location_text)}</td></tr>` : ''}
              ${job.employment_type ? `<tr><td style="padding: 6px 0; color:#888; font-size:13px;">Job Type</td><td style="padding:6px 0; font-size:14px; font-weight:600;">${e(job.employment_type.replace('_', ' '))}</td></tr>` : ''}
              ${salaryLine ? `<tr><td style="padding: 6px 0; color:#888; font-size:13px;">Salary</td><td style="padding:6px 0; font-size:14px; font-weight:600;">${e(salaryLine)}</td></tr>` : ''}
              ${job.job_function ? `<tr><td style="padding: 6px 0; color:#888; font-size:13px;">Function</td><td style="padding:6px 0; font-size:14px; font-weight:600; text-transform: capitalize;">${e(job.job_function)}</td></tr>` : ''}
            </table>

            ${job.description ? `<p style="font-size: 14px; color: #555; line-height: 1.6; margin-bottom: 24px;">${e(job.description.slice(0, 300))}${job.description.length > 300 ? '...' : ''}</p>` : ''}

            <a href="${e(jobUrl)}" style="display: inline-block; background: #111; color: #bffa30; font-weight: 700; padding: 12px 28px; border-radius: 6px; text-decoration: none; font-size: 14px;">View Job & Apply →</a>

            <hr style="margin: 32px 0; border: none; border-top: 1px solid #e5e7eb;" />
            <p style="font-size: 12px; color: #aaa;">You're receiving this because you set up a job alert on <a href="${e(appUrl)}" style="color:#aaa;">GAIN Power</a>. <a href="${e(appUrl)}/MembershipManagement" style="color:#aaa;">Manage your alerts</a>.</p>
          </div>
        </div>
      `;

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: alert.user_email,
        subject: `🔔 New Job Match: ${e(job.title)} at ${e(job.org_name || '')}`,
        body: emailBody
      });
      emailsSent++;
    }

    return Response.json({ status: 'success', emailsSent });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});