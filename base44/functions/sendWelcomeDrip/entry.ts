import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { escapeHtml } from '../../shared/security.ts';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    
    // Find newly approved members who haven't gotten welcome email yet
    const newMembers = await base44.asServiceRole.entities.MemberProfile.filter({
      status: 'approved',
      updated_date: { $gte: dayAgo },
      crm_tags: { $nin: ['welcome_drip_sent'] }
    }, '-created_date', 50);

    let sent = 0;
    for (const member of newMembers) {
      if (!member.user_email) continue;

      const firstName = member.full_name?.split(' ')[0] || 'there';
      const hasHereTo = member.here_to?.length > 0;
      const wantsJobs = member.here_to?.includes('job_opportunities');
      const wantsNetwork = member.here_to?.includes('networking') || member.here_to?.includes('mentorship');
      const wantsLearn = member.here_to?.includes('learning_training');

      let body = `<p>Hi ${escapeHtml(firstName)},</p>
        <p>Welcome to <strong>GAIN Power</strong> — the largest network of progressive professionals. Your profile has been approved and you're officially in!</p>
        <p>Here's how to get the most out of your membership:</p>
        <ul>
          ${wantsJobs ? '<li><strong>🔍 Find Jobs:</strong> Browse hundreds of roles on campaigns and at progressive orgs → <a href="https://gainpower.org/Jobs">View Jobs</a></li>' : ''}
          ${wantsNetwork ? '<li><strong>🤝 Build Your Network:</strong> Connect with fellow organizers and professionals → <a href="https://gainpower.org/People">Browse People</a></li>' : ''}
          ${wantsLearn ? '<li><strong>📚 Level Up:</strong> Access trainings, masterclasses, and thought leadership → <a href="https://gainpower.org/LearningDashboard">Start Learning</a></li>' : ''}
          ${!hasHereTo ? '<li><strong>🛠️ Complete Your Profile:</strong> Add your skills and goals to get personalized recommendations → <a href="https://gainpower.org/CandidateProfile">Update Profile</a></li>' : ''}
          <li><strong>📅 Upcoming Events:</strong> Meet the community at virtual and in-person gatherings → <a href="https://gainpower.org/Events">See Events</a></li>
        </ul>
        <p>If you have any questions, just reply to this email or visit our <a href="https://gainpower.org/Help">Help Center</a>.</p>
        <p>Let's build the movement together,<br/>The GAIN Power Team</p>`;

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: member.user_email,
        subject: `Welcome to GAIN Power, ${firstName}! 🎉`,
        body,
        from_name: 'GAIN Power'
      });

      await base44.asServiceRole.entities.MemberProfile.update(member.id, {
        crm_tags: [...(member.crm_tags || []), 'welcome_drip_sent']
      });

      sent++;
    }

    return Response.json({ success: true, sent, total: newMembers.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});