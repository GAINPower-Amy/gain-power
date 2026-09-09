import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

// Server-side coupon validation. Replaces direct client reads of the Coupon
// entity (M1, SECURITY_SWEEP_2026-08-17) so Coupon read RLS can be locked to
// admin without breaking checkout/join flows. Exact-code lookup only — no
// enumeration. Returns a minimal, generic-error shape.

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Require an authenticated user — anonymous callers can't probe codes.
    let user = null;
    try { user = await base44.auth.me(); } catch (_) {}
    if (!user) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const body = await req.json();
    const code = String(body.code || '').trim().toUpperCase();
    if (!code || code.length > 40) {
      return Response.json({ valid: false, reason: 'Invalid or expired coupon code.' });
    }

    const coupons = await base44.asServiceRole.entities.Coupon.filter(
      { code, status: 'active' }, null, 1
    );

    // One generic failure message for all invalid states — don't leak whether
    // a code exists, is expired, or is exhausted.
    const invalid = () =>
      Response.json({ valid: false, reason: 'Invalid or expired coupon code.' });

    if (!coupons.length) return invalid();
    const coupon = coupons[0];

    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) return invalid();
    if (coupon.max_uses && (coupon.current_uses || 0) >= coupon.max_uses) return invalid();

    // Return only what the UI needs to display/apply — never usage counts,
    // max_uses, or internal notes.
    return Response.json({
      valid: true,
      coupon: {
        code: coupon.code,
        discount_type: coupon.discount_type,
        discount_value: coupon.discount_value ?? null,
        applies_to: coupon.applies_to || 'all',
        description: coupon.description || ''
      }
    });
  } catch (error) {
    return Response.json({ error: 'Validation failed' }, { status: 500 });
  }
});
