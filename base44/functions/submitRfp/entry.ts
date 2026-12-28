import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { alertAdmins } from '../../shared/adminAlert.ts';
import { approvalRequired, isApprovedMember } from '../../shared/memberApproval.ts';
import { invitedVendorIds, MAX_INVITED_VENDORS } from '../../shared/rfpInvites.ts';

// The poster's side of RFP review. RFP.status is locked in the database, so this is
// the only way a poster can move one: into review, or back to a draft to edit it.
// It never makes an RFP live and never emails a vendor.
const MAX_IN_REVIEW = 10;

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!isApprovedMember(user)) return approvalRequired();

    const { rfp_id, action } = await req.json().catch(() => ({}));
    if (!rfp_id || !['submit', 'withdraw'].includes(action)) {
      return Response.json({ error: 'rfp_id and a valid action are required' }, { status: 400 });
    }

    const svc = base44.asServiceRole.entities;
    const rfp = await svc.RFP.get(String(rfp_id)).catch(() => null);
    // The same answer for "missing" and "not yours", so ids can't be probed.
    if (!rfp || rfp.created_by_id !== user.id) return Response.json({ error: 'RFP not found' }, { status: 404 });
    const status = rfp.status || 'draft';

    if (action === 'withdraw') {
      if (!['pending_review', 'active'].includes(status)) {
        return Response.json({ error: 'This RFP is not in review or live' }, { status: 409 });
      }
      await svc.RFP.update(rfp.id, { status: 'draft' });
      return Response.json({ ok: true, status: 'draft' });
    }

    if (!['draft', 'changes_requested'].includes(status)) {
      return Response.json({ error: 'This RFP has already been submitted' }, { status: 409 });
    }
    if (!String(rfp.title || '').trim() || !String(rfp.description || '').trim()) {
      return Response.json({ error: 'Title and description are required' }, { status: 400 });
    }
    if (invitedVendorIds(rfp).length > MAX_INVITED_VENDORS) {
      return Response.json({ error: `You can invite up to ${MAX_INVITED_VENDORS} vendors to one RFP.` }, { status: 400 });
    }
    const waiting = await svc.RFP.filter({ created_by_id: user.id, status: 'pending_review' }, null, MAX_IN_REVIEW);
    if (waiting.length >= MAX_IN_REVIEW) {
      return Response.json({ error: 'You already have several RFPs in review. Please wait for a decision on those first.' }, { status: 429 });
    }

    const submittedAt = new Date().toISOString();
    await svc.RFP.update(rfp.id, { status: 'pending_review', submitted_at: submittedAt, review_note: '' });
    await alertAdmins(base44, {
      kind: 'rfp_review',
      title: 'RFP waiting for review',
      body: `"${String(rfp.title).slice(0, 150)}" from ${rfp.organization_name || user.full_name || user.email}`,
      path: '/AdminModeration?tab=rfps',
      external_id: `rfp_review:${rfp.id}:${submittedAt}`,
    });
    return Response.json({ ok: true, status: 'pending_review' });
  } catch (error) {
    console.error('submitRfp error', (error as Error)?.message);
    return Response.json({ error: 'Unable to submit this RFP' }, { status: 500 });
  }
}
