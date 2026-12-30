import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { isApprovedMember, approvalRequired } from '../../shared/memberApproval.ts';
import { alertAdmins } from '../../shared/adminAlert.ts';

// A member asks GAIN to verify their identity and current role. Nothing shows
// publicly until an admin approves it in /AdminVerifications.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Sign in required' }, { status: 401 });
    if (!isApprovedMember(user)) return approvalRequired();

    const body = await req.json().catch(() => ({}));
    const evidence = typeof body.evidence === 'string' ? body.evidence.trim().slice(0, 1500) : '';
    if (evidence.length < 10) {
      return Response.json({ error: 'Tell us how we can confirm your identity and current role (for example your work email or LinkedIn).' }, { status: 400 });
    }

    const svc = base44.asServiceRole.entities;
    const email = String(user.email || '').trim().toLowerCase();
    const [me] = await svc.MemberProfile.filter({ user_email: email }, null, 1);
    if (!me || me.status !== 'approved') return approvalRequired();
    if (me.verification_status === 'requested') return Response.json({ error: 'Your request is already with our team.' }, { status: 409 });
    if (me.is_verified) return Response.json({ error: 'You are already verified.' }, { status: 409 });

    const now = new Date().toISOString();
    await svc.MemberProfile.update(me.id, {
      verification_status: 'requested',
      verification_requested_at: now,
      verification_evidence: evidence,
      verification_review_note: null,
    });
    await alertAdmins(base44, {
      kind: 'verification_request',
      title: `Verification request: ${me.full_name || 'member'}`,
      path: '/AdminVerifications',
      external_id: `verification:${me.id}:${now.slice(0, 10)}`,
    });
    return Response.json({ status: 'requested' });
  } catch (error) {
    console.error('requestProfileVerification error:', error?.message || error);
    return Response.json({ error: 'Unable to send your request' }, { status: 500 });
  }
}
