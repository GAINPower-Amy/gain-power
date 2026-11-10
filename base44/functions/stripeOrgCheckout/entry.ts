import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@17.4.0';
import { MEMBERSHIP_TIERS, SELF_SERVE_TIER_IDS } from '../../shared/membershipTiers.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

// Annual-only organization membership checkout. Monthly billing is not offered.
// Prices and modules come from base44/shared/membershipTiers.ts.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { orgId, tier, billing_cycle } = await req.json();
    if (!orgId || !tier) return Response.json({ error: 'Missing params' }, { status: 400 });
    // Paid organization memberships paused until the GAIN Power build is finished.
    return Response.json({ error: 'Paid organization memberships are paused while GAIN Power is being finished.' }, { status: 503 });
    // Annual only — reject any monthly request explicitly.
    if (billing_cycle && billing_cycle !== 'annual') {
      return Response.json({ error: 'Only annual billing is available for organization memberships.' }, { status: 400 });
    }
    if (!SELF_SERVE_TIER_IDS.includes(tier)) {
      return Response.json({ error: 'Invalid plan. Infrastructure Partnerships are arranged directly with GAIN Power.' }, { status: 400 });
    }

    const plan = MEMBERSHIP_TIERS[tier];
    const amount = plan.priceAnnualCents;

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

    // Safety: refuse self-serve checkout for orgs that already have an active
    // custom, same, or higher-priced plan — they must use Manage Billing or
    // contact us to change plans. Active = membership_plan set and not expired.
    const org = await base44.asServiceRole.entities.Organization.get(orgId).catch(() => null);
    if (!org) return Response.json({ error: 'Organization not found.' }, { status: 404 });
    const currentPlan = org.membership_plan && org.membership_plan !== 'none' ? org.membership_plan : null;
    const isActive = currentPlan && (!org.membership_expires_at || new Date(org.membership_expires_at) > new Date());
    if (isActive) {
      const currentDef = MEMBERSHIP_TIERS[currentPlan];
      const isCustom = currentDef?.custom === true;
      const sameTier = currentPlan === tier;
      const higher = !!currentDef && typeof currentDef.priceAnnualCents === 'number' && currentDef.priceAnnualCents > plan.priceAnnualCents;
      if (sameTier || isCustom || higher) {
        const currentLabel = currentDef?.name || currentPlan.replaceAll('_', ' ');
        return Response.json({ error: `This organization is already on ${currentLabel}. Use Manage Billing or contact us to change plans.` }, { status: 409 });
      }
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: `GAIN Power ${plan.name} — Annual Membership` },
          unit_amount: amount,
          recurring: { interval: 'year' }
        },
        quantity: 1
      }],
      mode: 'subscription',
      success_url: `https://gainpower.org/CheckoutSuccess?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `https://gainpower.org/OrgMembershipUpgrade?org_id=${orgId}`,
      customer_email: user.email,
      subscription_data: {
        metadata: {
          base44_app_id: Deno.env.get('BASE44_APP_ID'),
          type: 'org_membership',
          org_id: orgId,
          gain_id: identity?.gain_id || '',
          tier,
          billing_cycle: 'annual',
          pricing_version: '2026-v3'
        }
      },
      metadata: {
        base44_app_id: Deno.env.get('BASE44_APP_ID'),
        type: 'org_membership',
        org_id: orgId,
        tier,
        billing_cycle: 'annual',
        pricing_version: '2026-v3'
      }
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('Stripe org checkout error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});