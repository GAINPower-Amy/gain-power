import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import Stripe from 'npm:stripe@17.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { payment_intent_id, product_id, org_id } = await req.json();
    if (!payment_intent_id || !product_id || !org_id) {
      return Response.json({ error: 'Payment, product, and organization are required' }, { status: 400 });
    }

    let canPurchase = user.role === 'admin';
    let identity = null;
    if (!canPurchase) {
      let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
      if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
      identity = identities[0] || null;
      if (!identity?.gain_id) return Response.json({ error: 'GAIN identity not initialized' }, { status: 409 });
      let memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id, gain_id: identity.gain_id });
      if (!memberships.length) memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id, auth_user_ids: user.id });
      if (!memberships.length) {
        const emails = await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, status: 'verified' });
        for (const item of emails) {
          const legacy = await base44.asServiceRole.entities.OrgMembership.filter({ org_id, user_email: item.email });
          if (legacy.length) { memberships = legacy; break; }
        }
      }
      canPurchase = memberships.some((m) => ['primary_admin', 'owner', 'admin'].includes(m.org_role));
    }
    if (!canPurchase) return Response.json({ error: 'Forbidden' }, { status: 403 });

    const [intent, product, org] = await Promise.all([
      stripe.paymentIntents.retrieve(payment_intent_id),
      base44.asServiceRole.entities.JobProduct.get(product_id),
      base44.asServiceRole.entities.Organization.get(org_id),
    ]);

    if (!product || !product.is_active || !org) return Response.json({ error: 'Purchase target not found' }, { status: 404 });
    if (intent.status !== 'succeeded') return Response.json({ error: 'Payment has not completed' }, { status: 409 });

    // Mirror the same discount eligibility used in createPaymentIntent so a legitimately
    // discounted charge isn't rejected as a mismatch.
    const membershipActive = org.membership_plan && org.membership_plan !== 'none' &&
      (!org.membership_expires_at || new Date(org.membership_expires_at).getTime() > Date.now());
    const discountPct = membershipActive ? Math.max(0, Math.min(30, Number(org.job_discount_pct || 0))) : 0;
    const expectedAmount = Math.round(Number(product.price) * 100 * (1 - discountPct / 100));
    if (intent.amount !== expectedAmount || intent.currency !== 'usd') {
      return Response.json({ error: 'Payment amount does not match product price' }, { status: 409 });
    }
    const metadataIdentityMatches = intent.metadata?.gain_id
      ? !!identity?.gain_id && intent.metadata.gain_id === identity.gain_id
      : intent.metadata?.user_email === user.email;
    if (
      intent.metadata?.product_id !== product.id ||
      intent.metadata?.org_id !== org.id ||
      !metadataIdentityMatches
    ) {
      return Response.json({ error: 'Payment metadata mismatch' }, { status: 403 });
    }

    const existing = await base44.asServiceRole.entities.JobOrder.filter({ stripe_session_id: intent.id }, null, 1);
    if (existing.length) return Response.json({ success: true, order_id: existing[0].id, already_finalized: true });

    const order = await base44.asServiceRole.entities.JobOrder.create({
      org_id: org.id,
      org_name: org.org_name,
      product_id: product.id,
      product_title: product.title,
      amount_cents: intent.amount,
      stripe_session_id: intent.id,
      stripe_customer_id: typeof intent.customer === 'string' ? intent.customer : '',
      status: 'completed',
      expires_at: new Date(Date.now() + Number(product.duration_days || 30) * 86400000).toISOString(),
    });

    // Deliver what was paid for: the posting credits that unlock publishing.
    const creditsToGrant = Math.max(0, Number(product.job_credits ?? 1));
    if (creditsToGrant > 0) {
      await base44.asServiceRole.entities.Organization.update(org.id, {
        job_post_credits: Number(org.job_post_credits || 0) + creditsToGrant,
      });
    }

    return Response.json({ success: true, order_id: order.id, credits_granted: creditsToGrant });
  } catch (error) {
    console.error('finalizePaidJobOrder error', error);
    return Response.json({ error: error?.message || 'Unable to finalize purchase' }, { status: 500 });
  }
});