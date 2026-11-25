import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Gig placement boost: the server-side counterpart of boostJob.
// Boost credits are a paid product, so the balance check, the decrement and the
// boosted_until grant all happen here. Gig.boosted_until and MemberProfile.boost_credits
// are not writable by members.
const BOOST_DAYS = 7;

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { gig_id } = await req.json().catch(() => ({}));
    if (!gig_id) return Response.json({ error: 'gig_id is required' }, { status: 400 });

    const svc = base44.asServiceRole;
    const gig = await svc.entities.Gig.get(gig_id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!gig) return Response.json({ error: 'Gig not found' }, { status: 404 });

    const isStaff = user.role === 'admin';
    if (!isStaff && gig.seller_email !== user.email) return Response.json({ error: 'Forbidden' }, { status: 403 });
    if (gig.status !== 'published') return Response.json({ ok: false, reason: 'not_live' });

    const now = Date.now();
    const current = gig.boosted_until ? new Date(gig.boosted_until).getTime() : 0;

    if (!isStaff) {
      const profiles = await svc.entities.MemberProfile.filter({ user_email: user.email }, null, 1);
      const profile = profiles[0];
      if (!profile || (profile.boost_credits || 0) < 1) {
        return Response.json({ ok: false, reason: 'no_credits' });
      }
      await svc.entities.MemberProfile.update(profile.id, { boost_credits: (profile.boost_credits || 0) - 1 });
    }

    // Extends from the end of any current boost.
    const boostedUntil = new Date(Math.max(now, current) + BOOST_DAYS * 86400000).toISOString();
    await svc.entities.Gig.update(gig.id, { boosted_until: boostedUntil });
    return Response.json({ ok: true, boosted_until: boostedUntil });
  } catch (error) {
    return Response.json({ error: 'Unable to boost this gig' }, { status: 500 });
  }
}