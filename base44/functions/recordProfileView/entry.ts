import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { isApprovedMember } from '../../shared/memberApproval.ts';

// Records that a signed-in, approved member opened another member's profile.
// One record per viewer per profile per day. Admins are not recorded, so staff
// moderation never shows up in anyone's "who viewed" list.
const MAX_RECORDED_PER_DAY = 500;
const ID_RE = /^[A-Za-z0-9_-]{6,64}$/;

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ recorded: false }, { status: 401 });
    if (user.role === 'admin' || !isApprovedMember(user) || user.is_banned) {
      return Response.json({ recorded: false });
    }

    const { profile_id } = await req.json().catch(() => ({}));
    if (typeof profile_id !== 'string' || !ID_RE.test(profile_id)) {
      return Response.json({ error: 'profile_id is required' }, { status: 400 });
    }

    const svc = base44.asServiceRole.entities;
    const [viewed] = await svc.MemberProfile.filter({ id: profile_id }, null, 1);
    if (!viewed || viewed.status !== 'approved') return Response.json({ recorded: false });

    const myEmail = String(user.email || '').trim().toLowerCase();
    if (String(viewed.user_email || '').trim().toLowerCase() === myEmail) {
      return Response.json({ recorded: false });
    }

    const now = new Date();
    const view_day = now.toISOString().slice(0, 10);

    const existing = await svc.ProfileView.filter(
      { viewed_profile_id: profile_id, viewer_user_id: user.id, view_day }, null, 1);
    if (existing.length) {
      await svc.ProfileView.update(existing[0].id, { viewed_at: now.toISOString() });
      return Response.json({ recorded: true });
    }

    const todayCount = await svc.ProfileView.count({ viewer_user_id: user.id, view_day });
    if (typeof todayCount === 'number' && todayCount >= MAX_RECORDED_PER_DAY) {
      return Response.json({ recorded: false });
    }

    const [mine] = await svc.MemberProfile.filter({ user_email: myEmail }, null, 1);
    await svc.ProfileView.create({
      viewed_profile_id: profile_id,
      viewed_email: viewed.user_email || null,
      viewer_profile_id: mine?.id || null,
      viewer_email: myEmail,
      viewer_user_id: user.id,
      view_day,
      viewed_at: now.toISOString(),
    });
    return Response.json({ recorded: true });
  } catch (error) {
    console.error('recordProfileView error:', error?.message || error);
    return Response.json({ recorded: false }, { status: 500 });
  }
}
