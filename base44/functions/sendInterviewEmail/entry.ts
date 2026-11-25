import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import { escapeHtml } from '../../shared/security.ts';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { interview_id } = await req.json();
    if (!interview_id || typeof interview_id !== 'string') {
      return Response.json({ error: 'interview_id is required' }, { status: 400 });
    }

    const interview = await base44.asServiceRole.entities.Interview.get(interview_id);
    if (!interview) {
      return Response.json({ error: 'Interview not found' }, { status: 404 });
    }

    let canManage = user.role === 'admin';
    if (!canManage) {
      let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
      if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
      const identity = identities[0];
      if (!identity?.gain_id) return Response.json({ error: 'GAIN identity not initialized' }, { status: 409 });
      let memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: interview.org_id, gain_id: identity.gain_id });
      if (!memberships.length) memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: interview.org_id, auth_user_ids: user.id });
      if (!memberships.length) {
        const emails = await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, status: 'verified' });
        for (const item of emails) {
          const legacy = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: interview.org_id, user_email: item.email });
          if (legacy.length) { memberships = legacy; break; }
        }
      }
      canManage = memberships.some((membership) => ['primary_admin', 'owner', 'admin'].includes(membership.org_role));
    }

    if (!canManage) return Response.json({ error: 'Forbidden' }, { status: 403 });

    if (interview.email_sent) {
      return Response.json({ success: true, skipped: true });
    }

    const scheduledDate = new Date(interview.scheduled_date);
    if (Number.isNaN(scheduledDate.getTime())) {
      return Response.json({ error: 'Interview has an invalid scheduled date' }, { status: 400 });
    }

    const formattedDate = scheduledDate.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'America/New_York',
    });

    const meetingInfo = interview.meeting_link
      ? `\n\nMeeting Link: ${escapeHtml(interview.meeting_link)}`
      : '';

    const emailBody = `Hi ${escapeHtml(interview.candidate_name || 'there')},

We're excited to invite you to an interview for the position!

Interview Details:
- Date & Time: ${formattedDate} ET
${meetingInfo}

Please let us know if you have any questions.

Best regards,
GAIN Power Recruitment Team`;

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: interview.candidate_email,
      subject: 'Interview Invitation',
      body: emailBody,
    });

    await base44.asServiceRole.entities.Interview.update(interview.id, {
      email_sent: true,
    });

    return Response.json({ success: true, sent: true });
  } catch (error) {
    console.error('sendInterviewEmail error:', error);
    return Response.json({ error: 'Unable to send interview email' }, { status: 500 });
  }
});