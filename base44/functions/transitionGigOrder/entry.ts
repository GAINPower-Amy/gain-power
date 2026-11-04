import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { sanitizeWebUrl } from '../../shared/security.ts';

const normalize = (value: unknown) => String(value || '').trim().toLowerCase();

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id || !user?.email) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const orderId = String(body.order_id || '').trim();
    const action = String(body.action || '').trim();
    if (!orderId || !action) return Response.json({ error: 'order_id and action are required' }, { status: 400 });

    const order = await base44.asServiceRole.entities.GigOrder.get(orderId);
    if (!order?.id) return Response.json({ error: 'Order not found' }, { status: 404 });

    const email = normalize(user.email);
    const isBuyer = email === normalize(order.buyer_email);
    const isSeller = email === normalize(order.seller_email);
    const isAdmin = user.role === 'admin';
    if (!isBuyer && !isSeller && !isAdmin) return Response.json({ error: 'Forbidden' }, { status: 403 });

    const now = new Date().toISOString();
    let patch: Record<string, unknown> = {};

    if (action === 'deliver') {
      if (!isSeller && !isAdmin) return Response.json({ error: 'Only the seller can deliver this order' }, { status: 403 });
      if (!['in_progress', 'revision_requested'].includes(order.status)) return Response.json({ error: 'Order is not deliverable in its current state' }, { status: 409 });
      // Delivery links are rendered as anchors in the buyer's order view, so each
      // one must be an http(s) URL: anything else (javascript:, data:, junk) is
      // dropped rather than stored for a buyer to click.
      const files = Array.isArray(body.delivery_files)
        ? body.delivery_files.map((v: unknown) => sanitizeWebUrl(v, 1000)).filter(Boolean).slice(0, 20)
        : [];
      const message = String(body.delivery_message || '').slice(0, 10000);
      patch = { status: 'delivered', delivery_message: message, delivery_files: files, delivered_at: now };
    } else if (action === 'request_revision') {
      if (!isBuyer && !isAdmin) return Response.json({ error: 'Only the buyer can request a revision' }, { status: 403 });
      if (order.status !== 'delivered') return Response.json({ error: 'A revision can only be requested after delivery' }, { status: 409 });
      patch = { status: 'revision_requested' };
    } else if (action === 'accept_delivery') {
      if (!isBuyer && !isAdmin) return Response.json({ error: 'Only the buyer can accept delivery' }, { status: 403 });
      if (order.status !== 'delivered') return Response.json({ error: 'Only a delivered order can be completed' }, { status: 409 });
      patch = { status: 'completed', completed_at: now };
    } else {
      return Response.json({ error: 'Unsupported action' }, { status: 400 });
    }

    await base44.asServiceRole.entities.GigOrder.update(orderId, patch);
    return Response.json({ success: true, order_id: orderId, status: patch.status });
  } catch (error) {
    console.error('transitionGigOrder error:', error);
    return Response.json({ error: error?.message || 'Unable to update order' }, { status: 500 });
  }
});