import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const CHANNEL = '#waitlist-signups';
const BOT_USERNAME = 'GAIN Power Waitlist';
const BOT_ICON_EMOJI = ':mailbox_with_mail:';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const app = body.data;

    if (!app) {
      return Response.json({ success: true, skipped: true });
    }

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('slackbot');

    const source = app.how_heard || (app.why_join === 'Joined from the waitlist landing page'
      ? 'Waitlist landing page'
      : 'Apply form');
    const referral = app.referred_by ? `\n*Referral code:* ${app.referred_by}` : '';
    const linkedin = app.linkedin_url ? `\n*LinkedIn:* ${app.linkedin_url}` : '';
    const org = app.organization ? `\n*Organization:* ${app.organization}` : '';

    const message = {
      channel: CHANNEL,
      text: `New waitlist signup: ${app.full_name}`,
      username: BOT_USERNAME,
      icon_emoji: BOT_ICON_EMOJI,
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `:mailbox_with_mail: *New Waitlist Signup*\n*Name:* ${app.full_name}\n*Email:* <mailto:${app.email}|${app.email}>\n*Phone:* ${app.phone_number || '—'}${org}${linkedin}${referral}\n*Source:* ${source}`,
          },
        },
        {
          type: 'actions',
          elements: [
            {
              type: 'button',
              text: { type: 'plain_text', text: 'Review application' },
              url: 'https://gainpower.org/AdminApplications',
            },
          ],
        },
      ],
    };

    const response = await fetch('https://slack.com/api/chat.postMessage', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
    });

    const result = await response.json();
    if (!result.ok) {
      console.error('Slack error:', result.error);
      return Response.json({ success: false, error: result.error }, { status: 502 });
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});