import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import Stripe from 'npm:stripe@17.4.0';
import { safeReturnUrl } from '../../shared/safeRedirect.ts';
import { resolveCallerProfile } from '../../shared/fileOwnership.ts';

// Server-authoritative individual membership changes. Paid upgrades NEVER grant
// the entitlement from this function — they return a Stripe Checkout URL, and
// the webhook grants the plan only after verified payment. Downgrade to free is
// performed server-side (no payment involved). The client must never write
// membership_plan or fabricate a MembershipRecord with amount_paid.
const PLAN_PRICING: Record<string, { amount: number; label: string }> = {
  individual_monthly: { amount: 8999, label: 'Premium Membership' },
  individual_annual: { amount: 24999, label: 'Professional Membership' },
};

function membershipExpires(planId: string): string {
  const now = new Date();
  // Both individual tiers bill annually in this app.
  return new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()).toISOString();
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const planId = String(body?.plan_id || '').trim();

    if (!planId || !(planId in PLAN_PRICING) && planId !== 'free') {
      return Response.json({ error: 'Invalid plan' }, { status: 400 });
    }

    // Paid memberships paused until the GAIN Power build is finished. Free downgrades still work.
    if (planId !== 'free') {
      return Response.json({ error: 'Paid memberships are paused while GAIN Power is being finished.' }, { status: 503 });
    }

    const { identity, profile } = await resolveCallerProfile(base44, user);
    if (!profile) return Response.json({ error: 'Member profile not found' }, { status: 404 });

    // Downgrade to free: no payment, safe to apply immediately server-side.
    if (planId === 'free') {
      const now = new Date().toISOString();
      await base44.asServiceRole.entities.MemberProfile.update(profile.id, {
        membership_plan: 'free',
        membership_expires_at: null,
      });
      await base44.asServiceRole.entities.MembershipRecord.create({
        user_email: user.email,
        plan: 'free',
        status: 'cancelled',
        amount_paid: 0,
        billing_period_start: now,
        billing_period_end: null,
        notes: 'Cancelled membership',
      });
      return Response.json({ success: true, plan: 'free' });
    }

    // Paid upgrade: create a Stripe Checkout session and return its URL. The
    // webhook grants the plan after payment is confirmed.
    const pricing = PLAN_PRICING[planId];
    const origin = req.headers.get('origin') || 'https://gainpower.org';
    const success_url = safeReturnUrl(body?.return_url, origin, '/MembershipManagement?upgraded=1');
    const cancel_url = safeReturnUrl(body?.return_url, origin, '/MembershipManagement?canceled=1');

    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: `GAIN Power ${pricing.label} (Annual)` },
          unit_amount: pricing.amount,
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url,
      cancel_url,
      customer_email: user.email,
      metadata: {
        type: 'individual_membership',
        user_email: user.email,
        plan: planId,
        gain_id: identity?.gain_id || '',
      },
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('changeIndividualMembership error', error?.message || error);
    return Response.json({ error: error?.message || 'Unable to start membership checkout' }, { status: 500 });
  }
}