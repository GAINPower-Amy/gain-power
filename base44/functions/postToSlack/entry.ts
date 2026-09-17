import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const { event, data } = await req.json();

    if (event?.type === 'create' && event?.entity_name === 'JobApplication') {
      // Re-read the canonical application; never trust caller-supplied candidate data.
      const appId = event?.entity_id || data?.id;
      const app = appId ? await base44.asServiceRole.entities.JobApplication.get(appId).catch(() => null) : null;
      if (!app) return Response.json({ success: true, skipped: true, reason: 'application not found' });
      const slackWorkspaces = await base44.asServiceRole.entities.SlackWorkspace.filter({
        org_id: app.org_id,
        workspace_type: "internal",
        is_active: true,
      });

      if (!slackWorkspaces.length || !slackWorkspaces[0].hiring_channel_name) {
        return Response.json({ success: true, skipped: true });
      }

      const slack = slackWorkspaces[0];
      const message = {
        channel: slack.hiring_channel_name,
        text: `New application for ${app.job_title}`,
        blocks: [
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: `*New Application* 🎯\n*Position:* ${app.job_title}\n*Candidate:* ${app.candidate_name}\n*Email:* <mailto:${app.candidate_email}|${app.candidate_email}>`,
            },
          },
          {
            type: 'actions',
            elements: [
              {
                type: 'button',
                text: { type: 'plain_text', text: 'View in GAIN Power' },
                url: `https://gainpower.org/JobApplications?org_id=${app.org_id}`,
              },
            ],
          },
        ],
      };

      const response = await fetch('https://slack.com/api/chat.postMessage', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${slack.bot_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      });

      const result = await response.json();
      if (!result.ok) {
        console.error('Slack error:', result.error);
      }
      return Response.json({ success: result.ok });
    }

    if (event?.type === 'create' && event?.entity_name === 'SiteFeedback') {
      // Re-read the canonical feedback record; never trust caller-supplied attribution/content.
      const feedbackId = event?.entity_id || data?.id;
      const feedback = feedbackId ? await base44.asServiceRole.entities.SiteFeedback.get(feedbackId).catch(() => null) : null;
      if (!feedback) return Response.json({ success: true, skipped: true, reason: 'feedback not found' });

      // Find the org associated with this feedback (feedback creator's email -> their org membership)
      const memberships = await base44.asServiceRole.entities.OrgMembership.filter({
        user_email: feedback.user_email,
      });

      for (const membership of memberships) {
        const slackWorkspaces = await base44.asServiceRole.entities.SlackWorkspace.filter({
          org_id: membership.org_id,
          workspace_type: "community",
          is_active: true,
        });

        if (!slackWorkspaces.length || !slackWorkspaces[0].feedback_channel_name) continue;

        const slack = slackWorkspaces[0];
        const ratingStars = '⭐'.repeat(feedback.overall_rating || 0);

        const message = {
          channel: slack.feedback_channel_name,
          text: `New feedback from ${feedback.user_name}`,
          blocks: [
            {
              type: 'section',
              text: {
                type: 'mrkdwn',
                text: `*Feedback* ${ratingStars}\n*Category:* ${feedback.category || 'general'}\n*From:* ${feedback.user_name}`,
              },
            },
            {
              type: 'section',
              text: {
                type: 'mrkdwn',
                text: `_${feedback.liked || feedback.improve || 'No additional details'}_`,
              },
            },
            {
              type: 'actions',
              elements: [
                {
                  type: 'button',
                  text: { type: 'plain_text', text: 'View Feedback' },
                  url: `https://gainpower.org/AdminFeedback`,
                },
              ],
            },
          ],
        };

        await fetch('https://slack.com/api/chat.postMessage', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${slack.bot_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(message),
        });
      }

      return Response.json({ success: true });
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});