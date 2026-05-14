import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@17.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { orgId, tier } = await req.json();
    if (!orgId || !tier) return Response.json({ error: 'Missing params' }, { status: 400 });

    // Validate if user is org owner/admin or platform admin
    const memberships = await base44.entities.OrgMembership.filter({ org_id: orgId, user_email: user.email });
    const isOrgAdmin = memberships.some(m => m.org_role === 'owner' || m.org_role === 'admin');
    const isPlatformAdmin = user.role === 'admin';
    if (!isOrgAdmin && !isPlatformAdmin) return Response.json({ error: 'Unauthorized' }, { status: 403 });

    const amounts = { small: 100000, medium: 250000, large: 500000 };
    const amount = amounts[tier];
    if (!amount) return Response.json({ error: 'Invalid tier' }, { status: 400 });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: `Organization Membership - ${tier.charAt(0).toUpperCase() + tier.slice(1)} Tier`,
          },
          unit_amount: amount,
          recurring: { interval: 'month' },
        },
        quantity: 1,
      }],
      mode: 'subscription',
      success_url: `${Deno.env.get('BASE44_APP_URL')}/CheckoutSuccess?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${Deno.env.get('BASE44_APP_URL')}/OrgDashboard`,
      customer_email: user.email,
      subscription_data: {
        metadata: {
          base44_app_id: Deno.env.get('BASE44_APP_ID'),
          type: 'org_membership',
          org_id: orgId,
          tier: tier
        }
      },
      metadata: {
        base44_app_id: Deno.env.get('BASE44_APP_ID'),
        type: 'org_membership',
        org_id: orgId,
        tier: tier
      }
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('Stripe org checkout error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});