import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import { escapeHtml, assertPublicUrl } from '../../shared/security.ts';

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
  const in23hrs = new Date(now.getTime() + 23 * 60 * 60 * 1000).toISOString();
  const in25hrs = new Date(now.getTime() + 25 * 60 * 60 * 1000).toISOString();

  // Find published events starting in the 23–25 hour window
  const events = await base44.asServiceRole.entities.Event.filter({ status: 'published' });
  const upcoming = events.filter(e =>
    e.start_datetime >= in23hrs && e.start_datetime <= in25hrs
  );

  if (upcoming.length === 0) {
    return Response.json({ sent: 0, message: 'No events in reminder window' });
  }

  let totalSent = 0;

  for (const event of upcoming) {
    // Get all RSVPs for this event
    const rsvps = await base44.asServiceRole.entities.EventRSVP.filter({ event_id: event.id });
    const attendees = rsvps.filter(r => r.rsvp_status === 'going' || r.rsvp_status === 'interested');

    const startDate = new Date(event.start_datetime);
    const dateStr = startDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const timeStr = startDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });

    for (const rsvp of attendees) {
      // Only render a sanitized, http(s) link in the outbound email; reject
      // javascript:/data: schemes that could execute in a mail client preview.
      const safeLink = assertPublicUrl(event.registration_link || event.virtual_link || '');
      const e = (v) => escapeHtml(v);
      const locationLine = event.location_type === 'virtual'
        ? (safeLink ? `This is a virtual event. Join here: ${safeLink}` : 'This is a virtual event.')
        : event.location_text
          ? `Location: ${event.location_text}`
          : '';

      const body = `
<div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #111;">
  <div style="background: #000; padding: 24px 32px;">
    <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/c0540f4fb_WhiteOfficial2023GAINPowerLogowide2500x500px.png" alt="GAIN Power" style="height: 28px;" />
  </div>
  <div style="padding: 32px;">
    <p style="color: #666; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; margin: 0 0 8px;">⏰ EVENT REMINDER</p>
    <h1 style="font-size: 24px; font-weight: 700; margin: 0 0 8px;">${e(event.title)}</h1>
    <p style="color: #555; margin: 0 0 24px;">This event is happening <strong>tomorrow!</strong></p>

    <div style="background: #f5f5f5; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
      <p style="margin: 0 0 8px;">📅 <strong>${e(dateStr)}</strong></p>
      <p style="margin: 0 0 8px;">🕐 <strong>${e(timeStr)}</strong></p>
      ${locationLine ? `<p style="margin: 0;">${event.location_type === 'virtual' ? '💻' : '📍'} ${e(locationLine)}</p>` : ''}
      ${rsvp.confirmation_code ? `<p style="margin: 8px 0 0; font-size: 12px; color: #888;">Confirmation: <strong>${e(rsvp.confirmation_code)}</strong></p>` : ''}
    </div>

    ${event.description ? `<p style="color: #444; line-height: 1.6; margin-bottom: 24px;">${e(event.description.replace(/[#*>`\-]/g, '').slice(0, 300))}…</p>` : ''}

    ${safeLink
      ? `<a href="${e(safeLink)}" style="display: inline-block; background: #000; color: #fff; padding: 12px 24px; border-radius: 50px; text-decoration: none; font-weight: 600;">Join Event →</a>`
      : ''}
  </div>
  <div style="padding: 16px 32px; background: #f5f5f5; color: #999; font-size: 12px;">
    You're receiving this because you RSVP'd on GAINPower.org
  </div>
</div>`;

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: rsvp.user_email,
        subject: `⏰ Reminder: "${e(event.title)}" is tomorrow`,
        body,
      });
      totalSent++;
    }
  }

  return Response.json({ sent: totalSent, events: upcoming.length });
});