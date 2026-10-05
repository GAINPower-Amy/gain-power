import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { coupon_code, product_id, org_id } = await req.json();
    const code = String(coupon_code || '').trim();
    if (!code || !product_id || !org_id) {
      return Response.json({ error: 'Coupon, product, and organization are required' }, { status: 400 });
    }

    let canPurchase = user.role === 'admin';
    if (!canPurchase) {
      let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
      if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
      const identity = identities[0];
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

    const [org, product, coupons] = await Promise.all([
      base44.asServiceRole.entities.Organization.get(org_id),
      base44.asServiceRole.entities.JobProduct.get(product_id),
      base44.asServiceRole.entities.Coupon.filter({ code, status: 'active' }, null, 10),
    ]);

    if (!org) return Response.json({ error: 'Organization not found' }, { status: 404 });
    if (!product || !product.is_active) return Response.json({ error: 'Product is not available' }, { status: 404 });

    const coupon = coupons[0];
    if (!coupon || coupon.discount_type !== 'free') {
      return Response.json({ error: 'Invalid or unsupported coupon' }, { status: 400 });
    }
    // Reward coupons are earned by a specific organization. Only that org may
    // redeem its earned reward, so a guessed/stolen code can't be spent by a
    // different org.
    if (coupon.earned_org_id && coupon.earned_org_id !== org_id) {
      return Response.json({ error: 'This reward was earned by a different organization' }, { status: 403 });
    }
    if (coupon.expires_at && new Date(coupon.expires_at).getTime() <= Date.now()) {
      return Response.json({ error: 'Coupon has expired' }, { status: 400 });
    }
    if (coupon.max_uses && Number(coupon.current_uses || 0) >= Number(coupon.max_uses)) {
      return Response.json({ error: 'Coupon has reached its usage limit' }, { status: 409 });
    }

    const prior = await base44.asServiceRole.entities.CouponRedemption.filter({
      coupon_id: coupon.id,
      user_email: user.email,
    }, null, 1);
    if (prior.length) return Response.json({ error: 'You have already redeemed this coupon' }, { status: 409 });

    const order = await base44.asServiceRole.entities.JobOrder.create({
      org_id: org.id,
      org_name: org.org_name,
      product_id: product.id,
      product_title: product.title,
      amount_cents: 0,
      stripe_session_id: `free_${crypto.randomUUID()}`,
      stripe_customer_id: '',
      status: 'completed',
      expires_at: new Date(Date.now() + Number(product.duration_days || 30) * 86400000).toISOString(),
      coupon_code: coupon.code,
    });

    await base44.asServiceRole.entities.CouponRedemption.create({
      coupon_id: coupon.id,
      coupon_code: coupon.code,
      user_email: user.email,
      membership_type: product.title,
      original_price: Number(product.price || 0),
      discount_amount: Number(product.price || 0),
      final_price: 0,
    });

    const nextUses = Number(coupon.current_uses || 0) + 1;
    await base44.asServiceRole.entities.Coupon.update(coupon.id, {
      current_uses: nextUses,
      ...(coupon.max_uses && nextUses >= Number(coupon.max_uses) ? { status: 'expired' } : {}),
    });

    return Response.json({ success: true, order_id: order.id });
  } catch (error) {
    console.error('redeemFreeJobCoupon error', error);
    return Response.json({ error: error?.message || 'Unable to redeem coupon' }, { status: 500 });
  }
});