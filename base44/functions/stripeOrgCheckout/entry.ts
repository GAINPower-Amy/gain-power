import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@17.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

// Annual (year) and monthly (month) pricing in cents.
const PLANS = {
  organization_member: { annual: 100000, monthly: 10000, name: 'Organization Member' },
  talent_partner: { annual: 250000, monthly: 25000, name: 'Talent Partner' },
  leadership_partner: { annual: 500000, monthly: 50000, name: 'Leadership Partner' },
  leadership_circle: { annual: 1000000, monthly: 100000, name: 'Leadership Circle' },
  job_spiders: { annual: 1500000, monthly: 150000, name: 'Job Spiders' }
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { orgId, tier, billing_cycle = 'annual' } = await req.json();
    if (!orgId || !tier) return Response.json({ error: 'Missing params' }, { status: 400 });
    if (billing_cycle !== 'annual' && billing_cycle !== 'monthly') {
      return Response.json({ error: 'Invalid billing cycle' }, { status: 400 });
    }

    const plan = PLANS[tier];
    if (!plan) return Response.json({ error: 'Invalid plan. Infrastructure Partnerships are arranged directly with GAIN Power.' }, { status: 400 });

    let canBill = user.role === 'admin';
    let identity = null;
    if (!canBill) {
      let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
      if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
      identity = identities[0] || null;
      if (!identity?.gain_id) return Response.json({ error: 'GAIN identity not initialized' }, { status: 409 });
      let memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, gain_id: identity.gain_id });
      if (!memberships.length) memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, auth_user_ids: user.id });
      if (!memberships.length) {
        const emails = await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, status: 'verified' });
        for (const item of emails) {
          const legacy = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, user_email: item.email });
          if (legacy.length) { memberships = legacy; break; }
        }
      }
      canBill = memberships.some(m => ['primary_admin', 'owner', 'admin'].includes(m.org_role));
    }
    if (!canBill) return Response.json({ error: 'Unauthorized' }, { status: 403 });

    const amount = billing_cycle === 'monthly' ? plan.monthly : plan.annual;
    const interval = billing_cycle === 'monthly' ? 'month' : 'year';
    const cycleLabel = billing_cycle === 'monthly' ? 'Monthly' : 'Annual';

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: `GAIN Power ${plan.name} — ${cycleLabel} Membership` },
          unit_amount: amount,
          recurring: { interval }
        },
        quantity: 1
      }],
      mode: 'subscription',
      success_url: `${Deno.env.get('BASE44_APP_URL')}/CheckoutSuccess?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${Deno.env.get('BASE44_APP_URL')}/OrgMembershipUpgrade?org_id=${orgId}`,
      customer_email: user.email,
      subscription_data: {
        metadata: {
          base44_app_id: Deno.env.get('BASE44_APP_ID'),
          type: 'org_membership',
          org_id: orgId,
          gain_id: identity?.gain_id || '',
          tier,
          billing_cycle,
          pricing_version: '2026-v2'
        }
      },
      metadata: {
        base44_app_id: Deno.env.get('BASE44_APP_ID'),
        type: 'org_membership',
        org_id: orgId,
        tier,
        billing_cycle,
        pricing_version: '2026-v2'
      }
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('Stripe org checkout error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});