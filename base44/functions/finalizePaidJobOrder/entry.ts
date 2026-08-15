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

    const memberships = await base44.entities.OrgMembership.filter({ org_id, user_email: user.email });
    const canPurchase = memberships.some((m) => m.org_role === 'owner' || m.org_role === 'admin') || user.role === 'admin';
    if (!canPurchase) return Response.json({ error: 'Forbidden' }, { status: 403 });

    const [intent, product, org] = await Promise.all([
      stripe.paymentIntents.retrieve(payment_intent_id),
      base44.asServiceRole.entities.JobProduct.get(product_id),
      base44.asServiceRole.entities.Organization.get(org_id),
    ]);

    if (!product || !product.is_active || !org) return Response.json({ error: 'Purchase target not found' }, { status: 404 });
    if (intent.status !== 'succeeded') return Response.json({ error: 'Payment has not completed' }, { status: 409 });

    const expectedAmount = Math.round(Number(product.price) * 100);
    if (intent.amount !== expectedAmount || intent.currency !== 'usd') {
      return Response.json({ error: 'Payment amount does not match product price' }, { status: 409 });
    }
    if (
      intent.metadata?.product_id !== product.id ||
      intent.metadata?.org_id !== org.id ||
      intent.metadata?.user_email !== user.email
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

    return Response.json({ success: true, order_id: order.id });
  } catch (error) {
    console.error('finalizePaidJobOrder error', error);
    return Response.json({ error: error?.message || 'Unable to finalize purchase' }, { status: 500 });
  }
});