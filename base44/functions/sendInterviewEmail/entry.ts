import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { event, data } = await req.json();

    if (event.type === 'create' && event.entity_name === 'Interview') {
      const interview = data;

      // Only send if not already sent
      if (interview.email_sent) {
        return Response.json({ success: true, skipped: true });
      }

      const scheduledDate = new Date(interview.scheduled_date);
      const formattedDate = scheduledDate.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'America/New_York'
      });

      let meetingInfo = '';
      if (interview.meeting_link) {
        meetingInfo = `\n\nMeeting Link: ${interview.meeting_link}`;
      }

      const emailBody = `Hi ${interview.candidate_name},

We're excited to invite you to an interview for the position!

Interview Details:
- Date & Time: ${formattedDate} ET
${meetingInfo}
${interview.notes ? `\nNotes: ${interview.notes}` : ''}

Please let us know if you have any questions.

Best regards,
GAIN Power Recruitment Team`;

      const result = await base44.integrations.Core.SendEmail({
        to: interview.candidate_email,
        subject: 'Interview Invitation',
        body: emailBody,
      });

      // Mark email as sent
      await base44.asServiceRole.entities.Interview.update(interview.id, { email_sent: true });

      return Response.json({ success: true, sent: true });
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});