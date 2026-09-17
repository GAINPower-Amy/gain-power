import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@17.4.0';
import { safeReturnUrl } from '../../shared/safeRedirect.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { event_id, ticket_type_id } = body;
    const return_url = safeReturnUrl(body.success_url, req.headers.get('origin'), '/EventCheckoutSuccess?session_id={CHECKOUT_SESSION_ID}');
    const event_url = safeReturnUrl(null, req.headers.get('origin'), `/EventDetail?id=${event_id}`);

    const event = await base44.asServiceRole.entities.Event.get(event_id);
    const ticketType = await base44.asServiceRole.entities.EventTicketType.get(ticket_type_id);

    if (!event || !ticketType || ticketType.event_id !== event.id) {
        return Response.json({ error: 'Event or Ticket Type not found' }, { status: 404 });
    }

    if (event.status !== 'published' || !ticketType.is_active) {
        return Response.json({ error: 'Ticket sales are not available' }, { status: 400 });
    }

    if (ticketType.capacity && (ticketType.tickets_sold || 0) >= ticketType.capacity) {
        return Response.json({ error: 'This ticket type is sold out' }, { status: 409 });
    }

    if (ticketType.price <= 0) {
        return Response.json({ error: 'Ticket is free' }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Ticket: ${ticketType.name} - ${event.title}`,
              description: `Event: ${event.title}`
            },
            unit_amount: Math.round(ticketType.price * 100),
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: return_url,
      cancel_url: event_url,
      metadata: {
        type: 'event_ticket',
        event_id: event.id,
        ticket_type_id: ticketType.id,
        ticket_type_name: ticketType.name,
        ticket_price: ticketType.price.toString(),
        buyer_email: user.email,
        buyer_name: user.full_name
      }
    });

    return Response.json({ url: session.url });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});