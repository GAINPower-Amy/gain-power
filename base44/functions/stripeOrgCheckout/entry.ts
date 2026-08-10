import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@17.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { orgId, tier, billing_cycle = 'monthly' } = await req.json();
    if (!orgId || !tier) return Response.json({ error: 'Missing params' }, { status: 400 });

    // Validate if user is org owner/admin or platform admin
    const memberships = await base44.entities.OrgMembership.filter({ org_id: orgId, user_email: user.email });
    const isOrgAdmin = memberships.some(m => m.org_role === 'owner' || m.org_role === 'admin');
    const isPlatformAdmin = user.role === 'admin';
    if (!isOrgAdmin && !isPlatformAdmin) return Response.json({ error: 'Unauthorized' }, { status: 403 });

    // Annual billing = 2 months free (monthly × 10)
    const prices = {
      organization_member: { monthly: 9900, annual: 100000 },
      talent_partner: { monthly: 24900, annual: 250000 },
      leadership_partner: { monthly: 49900, annual: 500000 },
      leadership_circle: { monthly: 99900, annual: 1000000 },
      infrastructure_partner: { monthly: 250000, annual: 2500000 }
    };
    const tierPrices = prices[tier];
    if (!tierPrices) return Response.json({ error: 'Invalid tier' }, { status: 400 });
    const amount = billing_cycle === 'annual' ? tierPrices.annual : tierPrices.monthly;
    const interval = billing_cycle === 'annual' ? 'year' : 'month';

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: `Organization Membership - ${tier.charAt(0).toUpperCase() + tier.slice(1)} Tier`,
          },
          unit_amount: amount,
          recurring: { interval: interval },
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
          tier: tier,
          billing_cycle: billing_cycle
        }
      },
      metadata: {
        base44_app_id: Deno.env.get('BASE44_APP_ID'),
        type: 'org_membership',
        org_id: orgId,
        tier: tier,
        billing_cycle: billing_cycle
      }
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('Stripe org checkout error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});