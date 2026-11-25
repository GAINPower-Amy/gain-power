import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { escapeHtml } from '../../shared/security.ts';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    // Find dormant members: active status, no activity in 30+ days, not re-engaged recently
    const dormantMembers = await base44.asServiceRole.entities.MemberProfile.filter({
      status: 'approved',
      crm_status: 'active',
      last_active_date: { $lt: thirtyDaysAgo },
      crm_tags: { $nin: ['reengagement_sent'] }
    }, 'last_active_date', 50);

    // Also find members previously marked at_risk who haven't been re-engaged in 7+ days
    const atRiskMembers = await base44.asServiceRole.entities.MemberProfile.filter({
      status: 'approved',
      crm_status: 'at_risk',
      crm_tags: { $nin: ['reengagement_sent'] }
    }, 'last_active_date', 50);

    const allTargets = [...dormantMembers, ...atRiskMembers];
    let sent = 0;

    for (const member of allTargets) {
      if (!member.user_email) continue;

      const firstName = member.full_name?.split(' ')[0] || 'there';
      const daysInactive = member.last_active_date 
        ? Math.floor((Date.now() - new Date(member.last_active_date).getTime()) / (1000 * 60 * 60 * 24))
        : 'a while';

      const body = `<p>Hi ${escapeHtml(firstName)},</p>
        <p>We've missed you on <strong>GAIN Power</strong>! It's been about ${daysInactive} days since you last visited.</p>
        <p>A lot has happened since then — here's what you might have missed:</p>
        <ul>
          <li><strong>New Jobs:</strong> Fresh opportunities posted by campaigns and progressive orgs → <a href="https://gainpower.org/Jobs">Browse Jobs</a></li>
          <li><strong>New Connections:</strong> Members are joining every day and looking to connect → <a href="https://gainpower.org/People">Meet People</a></li>
          <li><strong>Events & Trainings:</strong> Virtual and in-person events to help you grow → <a href="https://gainpower.org/Events">View Events</a></li>
        </ul>
        <p>Come back and see what's new. If there's anything we can do to make GAIN Power more useful for you, just reply to this email — we read every response.</p>
        <p>Hope to see you back soon,<br/>The GAIN Power Team</p>`;

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: member.user_email,
        subject: `We miss you on GAIN Power, ${firstName} 💪`,
        body,
        from_name: 'GAIN Power'
      });

      await base44.asServiceRole.entities.MemberProfile.update(member.id, {
        crm_tags: [...(member.crm_tags || []), 'reengagement_sent'],
        crm_status: 'at_risk'
      });

      sent++;
    }

    return Response.json({ success: true, sent, dormant: dormantMembers.length, atRisk: atRiskMembers.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});