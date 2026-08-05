import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@17.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

// Annual subscription pricing (2 months free = ~17% discount)
const ANNUAL_PRICES = {
  'prod_UE3Zp9fABFCoPX': { amount: 149000, name: 'Annual Job Posting Subscription (30-Day Posts)' },
  'prod_UE3Z0iALdza4XM': { amount: 449000, name: 'Annual Featured Job Subscription' },
};

const PRODUCT_LABELS = {
  'prod_UE3Zp9fABFCoPX': '30-Day Job Posting',
  'prod_UE3Z0iALdza4XM': 'Featured Job',
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { productId, orgId, billing_cycle = 'one_time' } = await req.json();
    if (!productId || !orgId) return Response.json({ error: 'Missing params' }, { status: 400 });

    // ── Annual subscription flow ──
    if (billing_cycle === 'annual') {
      const annual = ANNUAL_PRICES[productId];
      if (!annual) return Response.json({ error: 'Annual pricing not available for this product' }, { status: 400 });

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{
          price_data: {
            currency: 'usd',
            product_data: { name: annual.name },
            unit_amount: annual.amount,
            recurring: { interval: 'year' },
          },
          quantity: 1,
        }],
        mode: 'subscription',
        success_url: `${Deno.env.get('BASE44_APP_URL')}/CheckoutSuccess?org_id=${orgId}&product=${encodeURIComponent(PRODUCT_LABELS[productId] || 'Job Posting')}&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${Deno.env.get('BASE44_APP_URL')}/JobProducts`,
        customer_email: user.email,
        subscription_data: {
          metadata: {
            base44_app_id: Deno.env.get('BASE44_APP_ID'),
            org_id: orgId,
            product_id: productId,
            billing_cycle: 'annual',
          },
        },
        metadata: {
          base44_app_id: Deno.env.get('BASE44_APP_ID'),
          org_id: orgId,
          product_id: productId,
          billing_cycle: 'annual',
        },
      });
      return Response.json({ url: session.url });
    }

    // ── One-time purchase flow (existing) ──
    const product = await stripe.products.retrieve(productId);
    const prices = await stripe.prices.list({ product: productId, limit: 1 });
    if (!prices.data.length) return Response.json({ error: 'No price found' }, { status: 400 });

    const priceId = prices.data[0].id;
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'payment',
      success_url: `${Deno.env.get('BASE44_APP_URL')}/CheckoutSuccess?org_id=${orgId}&product=${encodeURIComponent(PRODUCT_LABELS[productId] || 'Job Posting')}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${Deno.env.get('BASE44_APP_URL')}/JobProducts`,
      customer_email: user.email,
      metadata: {
        base44_app_id: Deno.env.get('BASE44_APP_ID'),
        org_id: orgId,
        product_id: productId,
        billing_cycle: 'one_time',
      },
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('Stripe checkout error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});