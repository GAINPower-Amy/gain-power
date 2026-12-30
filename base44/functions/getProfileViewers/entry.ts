import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Returns who viewed the caller's own profile in the last 90 days.
// Everyone gets counts. Names need the Professional plan (or admin), and the
// caller must not be browsing privately themselves. Each viewer's own privacy
// setting decides how much of them is shown.
const WINDOW_DAYS = 90;
const NAMES_PLANS = new Set(['individual_annual']);

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Sign in required' }, { status: 401 });

    const svc = base44.asServiceRole.entities;
    const email = String(user.email || '').trim().toLowerCase();
    const [me] = await svc.MemberProfile.filter({ user_email: email }, null, 1);
    if (!me) return Response.json({ total_views: 0, unique_viewers: 0, last_7_days: 0, viewers: [], can_see_names: false, reason: 'no_profile' });

    const since = new Date(Date.now() - WINDOW_DAYS * 86400000).toISOString();
    const views = await svc.ProfileView.filter(
      { viewed_profile_id: me.id, viewed_at: { $gte: since } }, '-viewed_at', 1000);

    const weekAgo = Date.now() - 7 * 86400000;
    const byViewer = new Map();
    for (const v of views) {
      const key = v.viewer_user_id || v.viewer_email;
      if (!key) continue;
      const cur = byViewer.get(key);
      if (cur) cur.days += 1;
      else byViewer.set(key, { profile_id: v.viewer_profile_id, last_viewed_at: v.viewed_at, days: 1 });
    }
    const last7 = new Set(views.filter((v) => Date.parse(v.viewed_at) >= weekAgo).map((v) => v.viewer_user_id || v.viewer_email)).size;

    const isAdmin = user.role === 'admin';
    const browsingPrivately = (me.profile_view_privacy || 'limited') === 'private';
    const hasPlan = NAMES_PLANS.has(me.membership_plan);
    const canSeeNames = isAdmin || (hasPlan && !browsingPrivately);
    const reason = canSeeNames ? null : (!hasPlan ? 'plan' : 'private');

    const base = {
      total_views: views.length,
      unique_viewers: byViewer.size,
      last_7_days: last7,
      window_days: WINDOW_DAYS,
      can_see_names: canSeeNames,
      reason,
    };
    if (!canSeeNames) return Response.json({ ...base, viewers: [] });

    const ids = [...new Set([...byViewer.values()].map((v) => v.profile_id).filter(Boolean))].slice(0, 200);
    const profiles = ids.length ? await svc.MemberProfile.filter({ id: { $in: ids } }, null, 200) : [];
    const pById = new Map(profiles.map((p) => [p.id, p]));

    const viewers = [];
    for (const v of [...byViewer.values()].slice(0, 200)) {
      const p = v.profile_id ? pById.get(v.profile_id) : null;
      if (!p || p.status !== 'approved') continue;
      const mode = p.profile_view_privacy || 'limited';
      const role = [p.current_title, p.current_employer].filter(Boolean).join(' at ');
      if (mode === 'name') {
        viewers.push({ mode, name: p.full_name || 'GAIN Power member', headline: role || null, headshot: p.headshot || null,
          profile_path: p.slug ? `/members/${p.slug}` : `/MemberProfileView?id=${p.id}`, verified: !!p.is_verified,
          last_viewed_at: v.last_viewed_at, days: v.days });
      } else if (mode === 'limited') {
        viewers.push({ mode, name: null, headline: role || 'A GAIN Power member', last_viewed_at: v.last_viewed_at, days: v.days });
      } else {
        viewers.push({ mode: 'private', name: null, headline: 'Private viewer', last_viewed_at: v.last_viewed_at, days: v.days });
      }
    }
    return Response.json({ ...base, viewers });
  } catch (error) {
    console.error('getProfileViewers error:', error?.message || error);
    return Response.json({ error: 'Unable to load profile viewers' }, { status: 500 });
  }
}
