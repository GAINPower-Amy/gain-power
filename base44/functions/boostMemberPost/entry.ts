import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Member post boost: the author pays one boost credit to lift their post to the
// top of the activity feed for a week. Boost credits are a paid product, so the
// balance check, the decrement and the boosted_until grant all happen here.
// MemberPost.boosted_until and MemberProfile.boost_credits are not writable by members.
const BOOST_DAYS = 7;
const CREDITS_PER_BOOST = 1;

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { post_id } = await req.json().catch(() => ({}));
    if (!post_id) return Response.json({ error: 'post_id is required' }, { status: 400 });

    const svc = base44.asServiceRole;
    const post = await svc.entities.MemberPost.get(post_id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!post) return Response.json({ error: 'Post not found' }, { status: 404 });

    const isStaff = user.role === 'admin';
    if (!isStaff && post.author_email !== user.email) return Response.json({ error: 'Forbidden' }, { status: 403 });
    if (post.status !== 'published') return Response.json({ ok: false, reason: 'not_live' });

    const now = Date.now();
    const current = post.boosted_until ? new Date(post.boosted_until).getTime() : 0;

    let profile = null;
    if (!isStaff) {
      const profiles = await svc.entities.MemberProfile.filter({ user_email: user.email }, null, 1);
      profile = profiles[0];
      if (!profile || (profile.boost_credits || 0) < CREDITS_PER_BOOST) {
        return Response.json({ ok: false, reason: 'no_credits' });
      }
    }

    // Extends from the end of any current boost.
    const boostedUntil = new Date(Math.max(now, current) + BOOST_DAYS * 86400000).toISOString();
    await svc.entities.MemberPost.update(post.id, { boosted_until: boostedUntil });

    let remaining = null;
    if (profile) {
      remaining = (profile.boost_credits || 0) - CREDITS_PER_BOOST;
      await svc.entities.MemberProfile.update(profile.id, { boost_credits: remaining });
    }

    return Response.json({ ok: true, boosted_until: boostedUntil, boost_credits: remaining });
  } catch (error) {
    console.error('boostMemberPost error', (error as Error)?.message);
    return Response.json({ error: 'Unable to boost this post' }, { status: 500 });
  }
}