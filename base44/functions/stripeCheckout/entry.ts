import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@17.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { productId, orgId } = await req.json();
    if (!productId || !orgId) return Response.json({ error: 'Missing params' }, { status: 400 });

    // Get product & price info
    const product = await stripe.products.retrieve(productId);
    const prices = await stripe.prices.list({ product: productId, limit: 1 });
    if (!prices.data.length) return Response.json({ error: 'No price found' }, { status: 400 });

    const priceId = prices.data[0].id;

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'payment',
      success_url: `${Deno.env.get('BASE44_APP_URL')}/job-checkout-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${Deno.env.get('BASE44_APP_URL')}/job-products`,
      customer_email: user.email,
      metadata: {
        base44_app_id: Deno.env.get('BASE44_APP_ID'),
        org_id: orgId,
        product_id: productId
      }
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('Stripe checkout error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});