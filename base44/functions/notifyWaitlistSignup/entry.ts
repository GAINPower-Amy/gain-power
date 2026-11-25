import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { secrets } from 'base44:runtime';
import { alertAdmins } from '../../shared/adminAlert.ts';
import { requireAdminAutomation } from '../../shared/automationAuth.ts';


// Escape user-controlled text before interpolating into HTML email body.
function escapeHtml(value) {
  if (value == null) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Only allow http/https links in href attributes; reject javascript: and data: schemes.
function safeUrl(url) {
  if (!url) return '';
  const v = String(url).trim();
  if (/^https?:\/\//i.test(v)) return escapeHtml(v);
  return '';
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    // Only the signup automation may trigger these notifications; an anonymous
    // caller could otherwise replay any application id and flood the admin inbox.
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const body = await req.json();

    // Trust boundary: re-read the AccessApplication from the database by id
    // instead of trusting caller-supplied body.data. Only real records that
    // passed submitAccessApplication validation/rate-limiting can trigger
    // notifications, closing the anonymous-POST injection vector.
    const appId = body?.data?.id || body?.entity_id || body?.id;
    if (!appId) {
      return Response.json({ success: true, skipped: true });
    }

    const records = await base44.asServiceRole.entities.AccessApplication.filter({ id: appId });
    const app = records && records[0];
    if (!app) {
      return Response.json({ success: true, skipped: true });
    }

    const adminEmail = secrets.get('ADMIN_EMAIL');
    // Beta app domain (gainpower.org still points to the legacy marketing site).
    const REVIEW_URL = 'https://gainpower.org/AdminApplications';

    const source = app.how_heard || (app.why_join === 'Joined from the waitlist landing page'
      ? 'Waitlist landing page'
      : 'Apply form');
    const referral = app.referred_by ? `\n*Referral code:* ${app.referred_by}` : '';
    const linkedin = app.linkedin_url ? `\n*LinkedIn:* ${app.linkedin_url}` : '';
    const org = app.organization ? `\n*Organization:* ${app.organization}` : '';

    // 1) Email notification to the admin with a "Review application" button.
    // All user-controlled values are HTML-escaped before interpolation.
    if (adminEmail) {
      const safeName = escapeHtml(app.full_name || '—');
      const safeEmail = escapeHtml(app.email);
      const safePhone = escapeHtml(app.phone_number || '—');
      const safeOrg = app.organization ? escapeHtml(app.organization) : '';
      const safeLinkedinHref = safeUrl(app.linkedin_url);
      const safeLinkedinLabel = escapeHtml(app.linkedin_url);
      const safeReferral = escapeHtml(app.referred_by);
      const safeSource = escapeHtml(source);

      const subject = `New waitlist signup: ${app.full_name || '(no name)'}`;
      const html = `
        <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#111;">
          <h2 style="margin-bottom:4px;">📬 New Waitlist Signup</h2>
          <p style="color:#555;margin-top:0;">A new access application just came in. Review and approve it in your admin queue.</p>
          <table cellpadding="0" cellspacing="0" style="font-size:14px;line-height:1.5;">
            <tr><td style="padding-right:12px;color:#888;">Name</td><td><strong>${safeName}</strong></td></tr>
            <tr><td style="padding-right:12px;color:#888;">Email</td><td><a href="mailto:${safeEmail}">${safeEmail}</a></td></tr>
            <tr><td style="padding-right:12px;color:#888;">Phone</td><td>${safePhone}</td></tr>
            ${safeOrg ? `<tr><td style="padding-right:12px;color:#888;">Organization</td><td>${safeOrg}</td></tr>` : ''}
            ${safeLinkedinHref ? `<tr><td style="padding-right:12px;color:#888;">LinkedIn</td><td><a href="${safeLinkedinHref}">${safeLinkedinLabel}</a></td></tr>` : ''}
            ${safeReferral ? `<tr><td style="padding-right:12px;color:#888;">Referral code</td><td>${safeReferral}</td></tr>` : ''}
            <tr><td style="padding-right:12px;color:#888;">Source</td><td>${safeSource}</td></tr>
          </table>
          <p style="margin:24px 0 8px;">
            <a href="${REVIEW_URL}" style="display:inline-block;background:#12ccf7;color:#000;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:9999px;font-size:14px;">Review application</a>
          </p>
          <p style="font-size:12px;color:#999;margin-top:16px;">Or paste this link: ${REVIEW_URL}</p>
        </div>`;
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: adminEmail,
          subject,
          body: html,
          from_name: 'GAIN Power Waitlist',
        });
      } catch (e) {
        console.error('Email notify error:', e.message);
      }
    }

    // 2) Best-effort push to the GAINiverse CRM (replaces the old Slack post).
    await alertAdmins(base44, {
      kind: 'access_application',
      title: `New waitlist signup: ${app.full_name || app.email}`,
      body: `${app.email}${app.organization ? ' · ' + app.organization : ''} · Source: ${source}`,
      path: '/AdminApplications',
      external_id: `waitlist:${app.id}`,
      metadata: { application_id: app.id },
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}