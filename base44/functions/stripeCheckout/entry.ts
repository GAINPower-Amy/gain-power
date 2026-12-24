import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@17.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
const PRODUCTS = {
  'prod_UE3Zp9fABFCoPX': { amount: 14900, name: '30-Day Standard Job Posting' }, // $149, matches the 2026 rate sheet and every on-site price label
  'prod_UE3Z0iALdza4XM': { amount: 44900, name: 'Featured Job Posting' }
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { productId, orgId, billing_cycle = 'one_time' } = await req.json();
    if (!productId || !orgId) return Response.json({ error: 'Missing params' }, { status: 400 });
    if (billing_cycle !== 'one_time') return Response.json({ error: 'Annual job subscriptions have been replaced by organization memberships with included credits.' }, { status: 400 });

    let canPurchase = user.role === 'admin';
    let identity = null;
    if (!canPurchase) {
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
      canPurchase = memberships.some(m => ['primary_admin', 'owner', 'admin'].includes(m.org_role));
    }
    if (!canPurchase) return Response.json({ error: 'Unauthorized' }, { status: 403 });

    const product = PRODUCTS[productId];
    if (!product) return Response.json({ error: 'Unsupported job product' }, { status: 400 });

    const org = await base44.asServiceRole.entities.Organization.get(orgId);
    const membershipActive = org.membership_plan && org.membership_plan !== 'none' &&
      (!org.membership_expires_at || new Date(org.membership_expires_at).getTime() > Date.now());
    const discountPct = membershipActive ? Math.max(0, Math.min(30, Number(org.job_discount_pct || 0))) : 0;
    const discountedAmount = Math.round(product.amount * (1 - discountPct / 100));

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: discountPct ? `${product.name} — ${discountPct}% Member Discount` : product.name },
          unit_amount: discountedAmount
        },
        quantity: 1
      }],
      mode: 'payment',
      success_url: `https://gainpower.org/CheckoutSuccess?session_id={CHECKOUT_SESSION_ID}&org_id=${orgId}&product=${encodeURIComponent(product.name)}`,
      cancel_url: `https://gainpower.org/OrgJobDashboard?org_id=${orgId}`,
      customer_email: user.email,
      metadata: {
        base44_app_id: Deno.env.get('BASE44_APP_ID'),
        type: 'job_order',
        org_id: orgId,
        gain_id: identity?.gain_id || '',
        product_id: productId,
        billing_cycle: 'one_time',
        list_amount_cents: String(product.amount),
        member_discount_pct: String(discountPct)
      }
    });

    return Response.json({ url: session.url, list_amount_cents: product.amount, charged_amount_cents: discountedAmount, member_discount_pct: discountPct });
  } catch (error) {
    console.error('Stripe checkout error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});