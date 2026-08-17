import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@14.21.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { product_id, org_id } = await req.json();

    if (!product_id || !org_id) {
      return Response.json({ error: 'Product and organization are required' }, { status: 400 });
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

    const [product, org] = await Promise.all([
      base44.asServiceRole.entities.JobProduct.get(product_id),
      base44.asServiceRole.entities.Organization.get(org_id),
    ]);
    if (!product || !product.is_active) return Response.json({ error: 'Product is not available' }, { status: 404 });
    if (!org) return Response.json({ error: 'Organization not found' }, { status: 404 });

    const amountCents = Math.round(Number(product.price) * 100);
    if (!Number.isFinite(amountCents) || amountCents < 50) {
      return Response.json({ error: 'Invalid product price' }, { status: 400 });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountCents,
      currency: 'usd',
      metadata: {
        product_id: product.id,
        org_id: org.id,
        org_name: org.org_name,
        product_title: product.title,
        gain_id: identity?.gain_id || '',
        user_email: user.email,
      },
    });

    return Response.json({
      client_secret: paymentIntent.client_secret,
      payment_intent_id: paymentIntent.id,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});