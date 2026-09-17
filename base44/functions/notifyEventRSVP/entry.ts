import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
        const { event, data } = await req.json();

        if (event.type !== 'create') return Response.json({ ok: true });

        const rsvpId = event?.entity_id || data?.id;
        if (!rsvpId) return Response.json({ ok: true, skipped: 'missing_rsvp_id' });
        const rsvp = await base44.asServiceRole.entities.EventRSVP.get(rsvpId).catch(() => null);
        if (!rsvp?.event_id) return Response.json({ ok: true, skipped: 'rsvp_not_found' });

        // Get the event to find the org
        const events = await base44.asServiceRole.entities.Event.filter({ id: rsvp.event_id });
        const evt = events[0];
        if (!evt?.org_id) return Response.json({ ok: true });

        // Find org members to notify
        const memberships = await base44.asServiceRole.entities.OrgMembership.filter({
            org_id: evt.org_id,
        });

        const recipientEmails = memberships
            .filter((m) => ['primary_admin', 'owner', 'admin'].includes(m.org_role))
            .map((m) => m.user_email)
            .filter(Boolean);

        const statusLabel = rsvp.rsvp_status === 'going' ? 'is going' : rsvp.rsvp_status === 'interested' ? 'is interested in' : 'RSVP\'d to';

        const notificationLink = `/OrgEventTickets?event_id=${rsvp.event_id}&rsvp_id=${rsvp.id}`;
        await Promise.all(
            recipientEmails.map(async (email) => {
                const existing = await base44.asServiceRole.entities.Notification.filter({
                    user_email: email,
                    type: 'event_rsvp',
                    link: notificationLink,
                });
                if (existing.length) return;
                await base44.asServiceRole.entities.Notification.create({
                    user_email: email,
                    type: 'event_rsvp',
                    title: `New RSVP for "${evt.title}"`,
                    message: `${rsvp.attendee_name || rsvp.user_email} ${statusLabel} your event.`,
                    link: notificationLink,
                    is_read: false,
                });
            })
        );

        return Response.json({ ok: true, notified: recipientEmails.length });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});