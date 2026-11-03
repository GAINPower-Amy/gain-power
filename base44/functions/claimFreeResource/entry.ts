import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Claims a FREE digital resource on behalf of the signed-in member.
// The purchase row is created here, server-side, only after confirming the
// resource really is free — a client-created row can never entitle anyone to a
// paid resource (secureResourceDownload requires a Stripe-verified session for
// those).
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.email) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { resource_id } = await req.json().catch(() => ({}));
    if (!resource_id || typeof resource_id !== 'string') {
      return Response.json({ error: 'resource_id is required' }, { status: 400 });
    }

    const resource = await base44.asServiceRole.entities.DigitalResource.get(resource_id).catch(() => null);
    if (!resource || resource.status !== 'approved') {
      return Response.json({ error: 'Resource not found' }, { status: 404 });
    }
    if (Number(resource.price) > 0) {
      return Response.json({ error: 'This resource requires payment' }, { status: 402 });
    }

    const existing = await base44.asServiceRole.entities.DigitalResourcePurchase.filter({
      resource_id,
      buyer_email: user.email,
      status: 'completed',
    });
    if (existing.length) {
      return Response.json({ success: true, already_claimed: true });
    }

    await base44.asServiceRole.entities.DigitalResourcePurchase.create({
      resource_id,
      resource_title: resource.title,
      buyer_email: user.email,
      buyer_name: user.full_name || '',
      creator_email: resource.creator_email,
      amount_paid: 0,
      status: 'completed',
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('claimFreeResource error:', error?.message || error);
    return Response.json({ error: 'Unable to claim resource' }, { status: 500 });
  }
});