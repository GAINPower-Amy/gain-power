import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Server-side RSVP + free ticket issuance.
// Members can no longer write RSVP rows directly: EventRSVP create is server-only and
// payment/ticket fields are admin-only. Every member RSVP runs through here, so the
// ticket type, its price and the payment status come from the database rather than the
// client, and the tickets_sold counter is incremented only by this function.
// Paid tickets are issued exclusively by checkoutEventTicket + the Stripe webhook.
const STATUSES = ['going', 'interested', 'not_going'];

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const eventId = body.event_id;
    const status = body.status || 'going';
    const ticketTypeId = body.ticket_type_id || null;

    if (!eventId) return Response.json({ error: 'event_id is required' }, { status: 400 });
    if (!STATUSES.includes(status)) return Response.json({ error: 'Invalid status' }, { status: 400 });

    const svc = base44.asServiceRole;
    const event = await svc.entities.Event.get(eventId).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!event) return Response.json({ error: 'Event not found' }, { status: 404 });
    if (event.status !== 'published') return Response.json({ error: 'Event is not open for RSVPs' }, { status: 400 });

    const existingRows = await svc.entities.EventRSVP.filter({ event_id: eventId, user_email: user.email }, null, 5);
    const existing = existingRows[0] || null;
    const holdsPaidTicket = existing?.payment_status === 'paid';

    let ticketType = null;
    if (status === 'going') {
      const activeTypes = await svc.entities.EventTicketType.filter({ event_id: eventId, is_active: true }, 'sort_order', 200);
      if (activeTypes.length) {
        if (!ticketTypeId) return Response.json({ ok: false, reason: 'ticket_required' }, { status: 400 });
        ticketType = activeTypes.find((t: any) => t.id === ticketTypeId) || null;
        if (!ticketType) return Response.json({ error: 'Invalid ticket type' }, { status: 400 });
        if ((ticketType.price || 0) > 0) {
          return Response.json({ ok: false, reason: 'payment_required' }, { status: 402 });
        }
        if (ticketType.capacity && (ticketType.tickets_sold || 0) >= ticketType.capacity) {
          return Response.json({ ok: false, reason: 'sold_out' }, { status: 409 });
        }
      }
    }

    // A confirmed paid ticket is left untouched by later free RSVP changes.
    const previousFreeTicketId = existing && !holdsPaidTicket && existing.rsvp_status === 'going'
      ? existing.ticket_type_id || null
      : null;
    const nextFreeTicketId = holdsPaidTicket ? null : (status === 'going' ? ticketType?.id || null : null);

    const data: Record<string, any> = {
      event_id: eventId,
      user_email: user.email,
      rsvp_status: status,
      attendee_name: user.full_name || existing?.attendee_name || null,
      confirmation_code: existing?.confirmation_code || `GAIN-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    };
    if (!holdsPaidTicket) {
      data.ticket_type_id = nextFreeTicketId;
      data.ticket_type_name = ticketType?.name || null;
      data.ticket_price = ticketType?.price || 0;
      data.payment_status = 'free';
    }

    const rsvp = existing
      ? await svc.entities.EventRSVP.update(existing.id, data)
      : await svc.entities.EventRSVP.create(data);

    // Keep the sold counter accurate for free tickets only (paid ones are counted by the webhook).
    if (previousFreeTicketId && previousFreeTicketId !== nextFreeTicketId) {
      const previous = await svc.entities.EventTicketType.get(previousFreeTicketId).catch(() => null);
      if (previous) {
        await svc.entities.EventTicketType.update(previous.id, {
          tickets_sold: Math.max(0, (previous.tickets_sold || 0) - 1),
        });
      }
    }
    if (nextFreeTicketId && nextFreeTicketId !== previousFreeTicketId) {
      const claimed = await svc.entities.EventTicketType.get(nextFreeTicketId).catch(() => null);
      if (claimed && (!claimed.capacity || (claimed.tickets_sold || 0) < claimed.capacity)) {
        await svc.entities.EventTicketType.update(claimed.id, { tickets_sold: (claimed.tickets_sold || 0) + 1 });
      }
    }

    return Response.json({ ok: true, rsvp });
  } catch (error) {
    return Response.json({ error: 'Unable to save this RSVP' }, { status: 500 });
  }
}