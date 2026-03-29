import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@17.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
const WEBHOOK_SECRET = Deno.env.get('STRIPE_WEBHOOK_SECRET');

Deno.serve(async (req) => {
  try {
    const signature = req.headers.get('stripe-signature');
    const body = await req.text();

    const event = await stripe.webhooks.constructEventAsync(body, signature, WEBHOOK_SECRET);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const base44 = createClientFromRequest(req);
      
      if (session.metadata?.type === 'org_membership') {
        const { org_id, tier } = session.metadata;
        await base44.asServiceRole.entities.Organization.update(org_id, {
          membership_plan: tier
        });
        console.log(`Org ${org_id} upgraded to ${tier}`);
      } else {
        const { org_id, product_id } = session.metadata;

        // Record order
        const order = await base44.asServiceRole.entities.JobOrder.create({
          org_id,
          product_id,
          stripe_session_id: session.id,
          stripe_customer_id: session.customer,
          amount_cents: session.amount_total,
          status: 'completed'
        });

        console.log(`Order created: ${order.id}`);
      }
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error.message);
    return Response.json({ error: error.message }, { status: 400 });
  }
});