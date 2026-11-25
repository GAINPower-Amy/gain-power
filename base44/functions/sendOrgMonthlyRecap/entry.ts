import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { escapeHtml } from '../../shared/security.ts';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

    // Find organizations with active memberships
    const orgs = await base44.asServiceRole.entities.Organization.filter({
      status: 'approved',
      membership_plan: { $nin: ['none', null] }
    }, '-created_date', 100);

    let sent = 0;

    for (const org of orgs) {
      // Find the org's admin/owner emails via OrgMembership
      const memberships = await base44.asServiceRole.entities.OrgMembership.filter({
        org_id: org.id,
        org_role: { $in: ['owner', 'admin'] }
      });

      const adminEmails = [...new Set(memberships.map(m => m.user_email).filter(Boolean))];
      if (!adminEmails.length) continue;

      // Get analytics for this org
      const recentViews = await base44.asServiceRole.entities.OrgAnalyticsEvent.filter({
        org_id: org.id,
        event_type: 'view',
        created_date: { $gte: thirtyDaysAgo }
      });
      const websiteClicks = recentViews.filter(e => e.event_type === 'website_click').length;
      const totalViews = recentViews.length;

      // Get active job listings
      const activeJobs = await base44.asServiceRole.entities.Job.filter({
        org_id: org.id,
        status: 'published'
      });

      const recapBody = `<p>Hi there,</p>
        <p>Here's your monthly recap for <strong>${escapeHtml(org.org_name)}</strong> on GAIN Power:</p>
        <div style="background:#f5f5f5;padding:16px;border-radius:8px;margin:16px 0;">
          <p><strong>📊 Profile Views:</strong> ${totalViews} views in the last 30 days</p>
          <p><strong>🔗 Website Clicks:</strong> ${websiteClicks} clicks to your website</p>
          <p><strong>💼 Active Job Listings:</strong> ${activeJobs.length} positions live</p>
        </div>
        <p><strong>Tips to boost your visibility:</strong></p>
        <ul>
          <li>Post a new job to get featured in our job digest → <a href="https://gainpower.org/OrgJobDashboard">Post a Job</a></li>
          <li>Share a thought leadership piece to establish expertise → <a href="https://gainpower.org/Posts">Write a Post</a></li>
          <li>Update your profile with recent projects and case studies → <a href="https://gainpower.org/OrgDashboard">Edit Profile</a></li>
          ${org.membership_plan === 'none' ? '<li><strong>Upgrade your plan</strong> for more job post credits and premium placement → <a href="https://gainpower.org/OrgMembershipUpgrade">View Plans</a></li>' : ''}
        </ul>
        <p>Thanks for being part of the GAIN Power community,<br/>The GAIN Power Team</p>`;

      for (const email of adminEmails) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: email,
          subject: `📊 Monthly Recap: ${org.org_name} on GAIN Power`,
          body: recapBody,
          from_name: 'GAIN Power'
        });
      }

      sent++;
    }

    return Response.json({ success: true, orgsProcessed: sent });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});