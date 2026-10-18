import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import { escapeHtml } from '../../shared/security.ts';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);

  const systemKey = null; // scheduled runs authenticate as an admin session
  const suppliedKey = req.headers.get('x-gain-system-key');
  let user = null;
  try { user = await base44.auth.me(); } catch (_) {}
  const isAdmin = user?.role === 'admin';
  const isSystem = !!systemKey && suppliedKey === systemKey;
  if (!isAdmin && !isSystem) {
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }

  const now = new Date();
  const oneWeekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString();
  const twoWeeksFromNow = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString();

  // Fetch data in parallel
  const [members, jobs, events, memberPosts, orgPosts, nominations] = await Promise.all([
    base44.asServiceRole.entities.MemberProfile.filter({ status: 'approved' }, '-created_date', 500),
    base44.asServiceRole.entities.Job.filter({ status: 'active' }, '-created_date', 10),
    base44.asServiceRole.entities.Event.filter({ status: 'published' }, 'start_datetime', 10),
    base44.asServiceRole.entities.MemberPost.filter({ status: 'published' }, '-published_at', 20),
    base44.asServiceRole.entities.Post.filter({ status: 'published' }, '-published_at', 10),
    base44.asServiceRole.entities.AwardNomination.filter({ status: 'approved' }, '-created_date', 5),
  ]);

  // Filter to this week's new jobs and recent posts
  const newJobs = jobs.filter(j => j.created_date >= oneWeekAgo).slice(0, 5);
  const recentPosts = [
    ...memberPosts.filter(p => (p.published_at || p.created_date) >= oneWeekAgo),
    ...orgPosts.filter(p => (p.published_at || p.created_date) >= oneWeekAgo),
  ].slice(0, 6);
  const upcomingEvents = events.filter(e => {
    const d = e.start_datetime;
    return d >= now.toISOString() && d <= twoWeeksFromNow;
  }).slice(0, 5);
  const newMembers = members.filter(m => m.created_date >= oneWeekAgo).slice(0, 5);
  const openVotes = nominations.slice(0, 3);

  // Use LLM to write a punchy intro paragraph
  let introText = '';
  try {
    const summaryPrompt = `You are the editor of GAIN Power's weekly community digest, a newsletter for pro-democracy political professionals. 
Write a single energetic 2-sentence intro paragraph summarizing this week in the community. 
Keep it punchy, warm, and action-oriented. Do not use bullet points. Sound like Fast Company meets a city magazine.
This week's highlights:
- ${newJobs.length} new job openings
- ${upcomingEvents.length} upcoming events in the next 2 weeks  
- ${recentPosts.length} community posts and dispatches
- ${newMembers.length} new members joined
- ${openVotes.length} award nominations open for voting`;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt: summaryPrompt });
    introText = result || '';
  } catch (_) {
    introText = `Another week of movement-building is underway. Here's everything you need to know to stay connected, find opportunity, and show up for democracy.`;
  }

  const weekLabel = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  // Build HTML email
  const buildEmail = () => {
    const e = (v) => escapeHtml(v);
    const accentCyan = '#12ccf7';
    const accentLime = '#bffa30';
    const accentPink = '#eb00b0';
    const accentMint = '#48f1d0';
    const baseUrl = 'https://gainpower.org';

    const jobsHtml = newJobs.length > 0 ? `
      <tr><td style="padding: 32px 0 16px;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="border-top: 3px solid #000; padding-top: 12px;">
              <span style="font-size: 10px; font-weight: 900; letter-spacing: 0.2em; color: ${accentCyan};">HIRING NOW</span>
            </td>
          </tr>
        </table>
        ${newJobs.map(j => `
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 16px; border-bottom: 1px solid #eee; padding-bottom: 16px;">
          <tr>
            <td>
              <p style="margin: 0; font-size: 16px; font-weight: 700; color: #000;">${e(j.title)}</p>
              <p style="margin: 4px 0 0; font-size: 13px; color: #666;">${e(j.org_name || '')}${j.location ? ' · ' + e(j.location) : ''}${j.job_type ? ' · ' + e(j.job_type.replace(/_/g, ' ')) : ''}</p>
              ${j.description ? `<p style="margin: 8px 0 0; font-size: 13px; color: #444; line-height: 1.5;">${e(j.description.slice(0, 140))}…</p>` : ''}
              <a href="${baseUrl}/JobDetail?id=${e(j.id)}" style="display: inline-block; margin-top: 10px; font-size: 11px; font-weight: 700; color: ${accentCyan}; text-decoration: none;">Apply →</a>
            </td>
          </tr>
        </table>`).join('')}
      </td></tr>` : '';

    const eventsHtml = upcomingEvents.length > 0 ? `
      <tr><td style="padding: 32px 0 16px;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="border-top: 3px solid #000; padding-top: 12px;">
              <span style="font-size: 10px; font-weight: 900; letter-spacing: 0.2em; color: ${accentPink};">ON THE CALENDAR</span>
            </td>
          </tr>
        </table>
        ${upcomingEvents.map(ev => {
          const dateStr = ev.start_datetime ? new Date(ev.start_datetime).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
          return `
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 16px; border-bottom: 1px solid #eee; padding-bottom: 16px;">
          <tr>
            <td style="width: 60px; vertical-align: top;">
              <div style="background: #000; color: #fff; text-align: center; padding: 8px 4px; border-radius: 8px; font-size: 11px; font-weight: 700; line-height: 1.3;">
                ${dateStr ? dateStr.split(',')[0] : ''}<br/>
                <span style="font-size: 16px;">${ev.start_datetime ? new Date(ev.start_datetime).getDate() : ''}</span>
              </div>
            </td>
            <td style="padding-left: 16px; vertical-align: top;">
              <p style="margin: 0; font-size: 15px; font-weight: 700; color: #000;">${e(ev.title)}</p>
              <p style="margin: 4px 0 0; font-size: 12px; color: #888;">${e(ev.org_name || '')}${ev.location_text ? ' · ' + e(ev.location_text) : ''}${ev.location_type === 'virtual' ? ' · Virtual' : ''}</p>
              <a href="${baseUrl}/EventDetail?id=${e(ev.id)}" style="display: inline-block; margin-top: 8px; font-size: 11px; font-weight: 700; color: ${accentPink}; text-decoration: none;">RSVP →</a>
            </td>
          </tr>
        </table>`;
        }).join('')}
      </td></tr>` : '';

    const postsHtml = recentPosts.length > 0 ? `
      <tr><td style="padding: 32px 0 16px;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="border-top: 3px solid #000; padding-top: 12px;">
              <span style="font-size: 10px; font-weight: 900; letter-spacing: 0.2em; color: ${accentMint};">THIS WEEK IN THE COMMUNITY</span>
            </td>
          </tr>
        </table>
        ${recentPosts.map(p => `
        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 16px; border-bottom: 1px solid #eee; padding-bottom: 16px;">
          <tr>
            <td>
              <p style="margin: 0; font-size: 15px; font-weight: 700; color: #000;">${e(p.title || p.author_name || 'Community Post')}</p>
              ${p.org_name || p.author_name ? `<p style="margin: 3px 0 0; font-size: 12px; color: #888;">${e(p.org_name || p.author_name)}</p>` : ''}
              ${(p.excerpt || p.body) ? `<p style="margin: 8px 0 0; font-size: 13px; color: #444; line-height: 1.5;">${e((p.excerpt || p.body || '').slice(0, 160))}…</p>` : ''}
            </td>
          </tr>
        </table>`).join('')}
        <p style="margin: 16px 0 0; font-size: 13px;"><a href="${baseUrl}/ActivityFeed" style="font-weight: 700; color: #000; text-decoration: none;">See all posts in the feed →</a></p>
      </td></tr>` : '';

    const votingHtml = openVotes.length > 0 ? `
      <tr><td style="padding: 32px 0 16px;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background: #000; border-radius: 16px; overflow: hidden;">
          <tr>
            <td style="padding: 24px 28px;">
              <p style="margin: 0; font-size: 10px; font-weight: 900; letter-spacing: 0.2em; color: ${accentLime};">⭐ AWARDS — YOUR VOTE COUNTS</p>
              <p style="margin: 8px 0 4px; font-size: 20px; font-weight: 800; color: #fff;">Nominations are open.</p>
              <p style="margin: 0 0 16px; font-size: 13px; color: rgba(255,255,255,0.6);">Community members are being nominated for the Powerful IDEA Awards. Cast your vote before the window closes.</p>
              ${openVotes.map(n => `<p style="margin: 4px 0; font-size: 13px; color: rgba(255,255,255,0.8);">· <strong>${e(n.nominee_name)}</strong> — ${e(n.category_name)}</p>`).join('')}
              <a href="${baseUrl}/AwardVote" style="display: inline-block; margin-top: 16px; background: ${accentLime}; color: #000; padding: 10px 24px; border-radius: 100px; font-size: 12px; font-weight: 900; text-decoration: none; letter-spacing: 0.05em;">CAST YOUR VOTE</a>
            </td>
          </tr>
        </table>
      </td></tr>` : '';

    const newMembersHtml = newMembers.length > 0 ? `
      <tr><td style="padding: 32px 0 16px;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="border-top: 3px solid #000; padding-top: 12px;">
              <span style="font-size: 10px; font-weight: 900; letter-spacing: 0.2em; color: #999;">NEW VOICES</span>
            </td>
          </tr>
        </table>
        <p style="margin: 12px 0 4px; font-size: 14px; color: #333;">Welcome to our ${newMembers.length} new member${newMembers.length !== 1 ? 's' : ''} this week:</p>
        ${newMembers.map(m => `<p style="margin: 6px 0; font-size: 13px; color: #000;"><strong>${e(m.full_name)}</strong>${m.current_title ? ' — ' + e(m.current_title) : ''}${m.current_employer ? ' at ' + e(m.current_employer) : ''}</p>`).join('')}
        <p style="margin: 12px 0 0;"><a href="${baseUrl}/People" style="font-size: 12px; font-weight: 700; color: #000; text-decoration: none;">Browse the full member directory →</a></p>
      </td></tr>` : '';

    return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin: 0; padding: 0; background: #f5f5f3; font-family: -apple-system, 'Helvetica Neue', Arial, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background: #f5f5f3; padding: 32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e5e5e3;">

        <!-- Header -->
        <tr><td style="background: #000; padding: 32px 40px;">
          <p style="margin: 0 0 4px; font-size: 10px; font-weight: 900; letter-spacing: 0.3em; color: rgba(255,255,255,0.4);">GAIN POWER</p>
          <p style="margin: 0; font-size: 28px; font-weight: 900; color: #fff; line-height: 1.1;">The Weekly Dispatch</p>
          <p style="margin: 8px 0 0; font-size: 12px; color: rgba(255,255,255,0.4);">${weekLabel}</p>
        </td></tr>

        <!-- Intro -->
        <tr><td style="padding: 32px 40px 0; border-bottom: 1px solid #eee;">
          <p style="margin: 0; font-size: 16px; line-height: 1.7; color: #222;">${e(introText)}</p>
        </td></tr>

        <!-- Content sections -->
        <tr><td style="padding: 0 40px;">
          <table width="100%" cellpadding="0" cellspacing="0">
            ${jobsHtml}
            ${eventsHtml}
            ${postsHtml}
            ${votingHtml}
            ${newMembersHtml}
          </table>
        </td></tr>

        <!-- Footer -->
        <tr><td style="background: #000; padding: 28px 40px; margin-top: 16px;">
          <p style="margin: 0 0 8px; font-size: 13px; color: rgba(255,255,255,0.5);">You're receiving this because you're an active GAIN Power member.</p>
          <a href="${baseUrl}" style="font-size: 12px; font-weight: 700; color: ${accentLime}; text-decoration: none;">Visit gainpower.org →</a>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
  };

  const emailHtml = buildEmail();
  const memberEmails = members.map(m => m.user_email).filter(Boolean);

  // Send in batches to avoid timeouts
  let sent = 0;
  let failed = 0;
  const batchSize = 20;

  for (let i = 0; i < memberEmails.length; i += batchSize) {
    const batch = memberEmails.slice(i, i + batchSize);
    await Promise.all(batch.map(async (email) => {
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: email,
          subject: `The Weekly Dispatch — ${weekLabel}`,
          body: emailHtml,
          from_name: 'GAIN Power',
        });
        sent++;
      } catch (_) {
        failed++;
      }
    }));
  }

  return Response.json({
    success: true,
    sent,
    failed,
    stats: {
      members: members.length,
      newJobs: newJobs.length,
      upcomingEvents: upcomingEvents.length,
      recentPosts: recentPosts.length,
      newMembers: newMembers.length,
      openVotes: openVotes.length,
    }
  });
});