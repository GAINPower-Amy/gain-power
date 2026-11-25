import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Referral points → boost credits.
// The reward table, the balance check and both writes (MemberProfile balances, ledger
// rows) live here so a member can never grant themselves credits from the browser.
// MemberProfile.referral_points and boost_credits are admin/server-write only.
const REWARDS = new Map([
  [10, 10],
  [25, 30],
  [50, 75],
]);

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { points } = await req.json().catch(() => ({}));
    const pointsCost = Number(points);
    const credits = REWARDS.get(pointsCost);
    if (!credits) return Response.json({ error: 'Unknown reward' }, { status: 400 });

    const svc = base44.asServiceRole;
    const profiles = await svc.entities.MemberProfile.filter({ user_email: user.email }, null, 1);
    const profile = profiles[0];
    if (!profile) return Response.json({ error: 'Profile not found' }, { status: 404 });

    const balance = profile.referral_points || 0;
    if (balance < pointsCost) return Response.json({ ok: false, reason: 'not_enough_points' });

    const nextPoints = balance - pointsCost;
    const nextCredits = (profile.boost_credits || 0) + credits;
    await svc.entities.MemberProfile.update(profile.id, {
      referral_points: nextPoints,
      boost_credits: nextCredits,
    });

    await svc.entities.ReferralRedemption.create({
      referrer_email: user.email,
      points_spent: pointsCost,
      discount_code: `BOOST-${credits}`,
      discount_value: `${credits} Boost Credits`,
      status: 'used',
      notes: 'Redeemed for boost credits',
    });

    await svc.entities.CreditTransaction.create({
      user_email: user.email,
      amount: credits,
      transaction_type: 'adjustment',
      description: `Redeemed ${pointsCost} referral points`,
    });

    return Response.json({ ok: true, referral_points: nextPoints, boost_credits: nextCredits });
  } catch (error) {
    return Response.json({ error: 'Unable to redeem points' }, { status: 500 });
  }
}