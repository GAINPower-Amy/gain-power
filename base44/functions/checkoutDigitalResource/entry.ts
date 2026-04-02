import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@17.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { resource_id, success_url } = body;

    const resource = await base44.entities.DigitalResource.get(resource_id);
    if (!resource || resource.status !== 'approved') {
        return Response.json({ error: 'Resource not found or not approved' }, { status: 404 });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: resource.title,
              description: "Digital Resource via GAIN Power"
            },
            unit_amount: Math.round(resource.price * 100),
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: success_url || "https://gainpower.org",
      cancel_url: success_url || "https://gainpower.org",
      metadata: {
        type: 'digital_resource',
        resource_id: resource.id,
        buyer_email: user.email,
        buyer_name: user.full_name,
        creator_email: resource.creator_email
      }
    });

    return Response.json({ url: session.url });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});