import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Admin-only: approve, reject or revoke a member's Verified Professional badge.
const ID_RE = /^[A-Za-z0-9_-]{6,64}$/;

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user || user.role !== 'admin') return Response.json({ error: 'Admins only' }, { status: 403 });

    const { profile_id, decision, note } = await req.json().catch(() => ({}));
    if (typeof profile_id !== 'string' || !ID_RE.test(profile_id)) return Response.json({ error: 'profile_id is required' }, { status: 400 });
    if (!['approve', 'reject', 'revoke'].includes(decision)) return Response.json({ error: 'decision must be approve, reject or revoke' }, { status: 400 });
    const reviewNote = typeof note === 'string' ? note.trim().slice(0, 1000) : '';

    const svc = base44.asServiceRole.entities;
    const [p] = await svc.MemberProfile.filter({ id: profile_id }, null, 1);
    if (!p) return Response.json({ error: 'Profile not found' }, { status: 404 });

    const now = new Date().toISOString();
    const update = decision === 'approve'
      ? { is_verified: true, verified_at: now, verification_status: 'verified', verification_review_note: reviewNote || null }
      : { is_verified: false, verified_at: null, verification_status: decision === 'reject' ? 'rejected' : 'none', verification_review_note: reviewNote || null };
    await svc.MemberProfile.update(p.id, update);
    console.log(`verification ${decision} for profile ${p.id} by admin ${user.id}`);
    return Response.json({ ok: true, ...update });
  } catch (error) {
    console.error('reviewProfileVerification error:', error?.message || error);
    return Response.json({ error: 'Unable to save the decision' }, { status: 500 });
  }
}
