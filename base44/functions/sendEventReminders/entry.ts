import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { escapeHtml } from '../../shared/security.ts';

Deno.serve(async (req) => {
    try {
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
        const startWindow = new Date(now.getTime() + 23.5 * 60 * 60 * 1000);
        const endWindow = new Date(now.getTime() + 24.5 * 60 * 60 * 1000);

        const events = await base44.asServiceRole.entities.Event.filter({
            status: "published"
        });
        
        const upcomingEvents = events.filter(e => {
            if (!e.start_datetime) return false;
            const eventTime = new Date(e.start_datetime).getTime();
            return eventTime >= startWindow.getTime() && eventTime < endWindow.getTime();
        });

        const host = req.headers.get("host") || "app.base44.com";
        const protocol = host.includes("localhost") ? "http" : "https";

        let sentCount = 0;

        for (const event of upcomingEvents) {
            const rsvps = await base44.asServiceRole.entities.EventRSVP.filter({
                event_id: event.id,
                rsvp_status: "going"
            });

            for (const rsvp of rsvps) {
                const eventUrl = `${protocol}://${host}/EventDetail?id=${event.id}`;
                
                const text = encodeURIComponent(event.title);
                const startDate = new Date(event.start_datetime);
                const endDate = event.end_datetime ? new Date(event.end_datetime) : new Date(startDate.getTime() + 60 * 60 * 1000);
                const dates = `${startDate.toISOString().replace(/-|:|\.\d\d\d/g,"")}/${endDate.toISOString().replace(/-|:|\.\d\d\d/g,"")}`;
                const details = encodeURIComponent(`Join here: ${eventUrl}`);
                const location = encodeURIComponent(event.location_text || event.location_type || 'Virtual');
                const gCalLink = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${dates}&details=${details}&location=${location}`;

                // Member-controlled event fields are escaped before entering HTML.
                const safeTitle = escapeHtml(event.title);
                const safeAttendee = escapeHtml(rsvp.attendee_name || rsvp.user_email);
                const safeWhere = escapeHtml(event.location_text || event.location_type || 'Virtual');
                const safeEventUrl = escapeHtml(eventUrl);
                const emailBody = `
                    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
                        <h2 style="color: #144fd9;">Reminder: ${safeTitle} is starting tomorrow!</h2>
                        <p>Hi ${safeAttendee},</p>
                        <p>This is a quick reminder that <strong>${safeTitle}</strong> is starting in 24 hours.</p>
                        <p><strong>When:</strong> ${startDate.toLocaleString()}</p>
                        <p><strong>Where:</strong> ${safeWhere}</p>
                        <br/>
                        <p><a href="${safeEventUrl}" style="background:#12ccf7;color:black;padding:10px 20px;text-decoration:none;border-radius:5px;font-weight:bold;display:inline-block;">View Event Details</a></p>
                        <br/>
                        <p>Add to your calendar:</p>
                        <ul>
                            <li><a href="${gCalLink}">Google Calendar</a></li>
                        </ul>
                    </div>
                `;

                await base44.asServiceRole.integrations.Core.SendEmail({
                    to: rsvp.user_email,
                    subject: `Reminder: ${event.title} starts tomorrow!`,
                    body: emailBody
                });
                
                sentCount++;
            }
        }

        return Response.json({ success: true, sentCount, eventsProcessed: upcomingEvents.length });
    } catch (error) {
        console.error(error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});