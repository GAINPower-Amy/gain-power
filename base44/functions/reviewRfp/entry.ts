import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { creatorEmail } from '../../shared/creatorContact.ts';
import { invitedVendorIds, sendVendorInvites } from '../../shared/rfpInvites.ts';
import { escapeHtml } from '../../shared/security.ts';

// Staff decision on an RFP in review. Approving is the only way an RFP goes live and
// the only thing that starts vendor emails: invited vendors here, matching providers
// through the "Match and Notify RFPs" workflow when the status becomes active.
export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const { rfp_id, action, note, submitted_at } = await req.json().catch(() => ({}));
    if (!rfp_id || !['approve', 'return'].includes(action)) {
      return Response.json({ error: 'rfp_id and a valid action are required' }, { status: 400 });
    }
    const reviewNote = String(note || '').trim().slice(0, 1000);
    if (action === 'return' && !reviewNote) {
      return Response.json({ error: 'Add a note telling the poster what to change' }, { status: 400 });
    }

    const svc = base44.asServiceRole;
    const rfp = await svc.entities.RFP.get(String(rfp_id)).catch(() => null);
    if (!rfp) return Response.json({ error: 'RFP not found' }, { status: 404 });
    // Approve exactly the version that was on screen, not one resubmitted since.
    if (rfp.status !== 'pending_review' || (rfp.submitted_at || '') !== (submitted_at || '')) {
      return Response.json({ error: 'This RFP changed since you opened it. Refresh and review it again.' }, { status: 409 });
    }

    const now = new Date().toISOString();
    const decision: Record<string, unknown> = { reviewed_at: now, reviewed_by_email: user.email, review_note: action === 'return' ? reviewNote : '' };
    const inviteCount = invitedVendorIds(rfp).length;
    // Invitations go out once per RFP, even if it is taken down and approved again.
    const sendInvites = action === 'approve' && inviteCount > 0 && !rfp.vendor_invites_sent_at;
    if (action === 'approve') {
      decision.status = 'active';
      if (sendInvites) Object.assign(decision, { vendor_invites_sent_at: now, vendor_invite_count: inviteCount, broadcast_count: inviteCount });
    } else {
      decision.status = 'changes_requested';
    }
    await svc.entities.RFP.update(rfp.id, decision);
    const invited = sendInvites ? await sendVendorInvites(base44, rfp) : 0;

    // Tell the poster. The decision stands even if a message fails.
    const poster = await creatorEmail(base44, rfp);
    if (poster) {
      const approved = action === 'approve';
      try {
        await svc.entities.Notification.create({
          user_email: poster,
          type: 'rfp_match',
          title: approved ? 'Your RFP is live' : 'Your RFP needs changes',
          message: approved ? `"${rfp.title}" was approved and is now open for proposals.` : `"${rfp.title}": ${reviewNote}`,
          link: approved ? `/RFPDetail?id=${rfp.id}` : `/RFPCreate?id=${rfp.id}`,
          actor_name: 'GAIN Power',
        });
        await svc.integrations.Core.SendEmail({
          to: poster,
          subject: approved ? `Your RFP is live: ${rfp.title}` : `Changes needed on your RFP: ${rfp.title}`,
          body: approved
            ? `Hello,<br /><br />Your RFP "${escapeHtml(rfp.title)}" was approved and is now open for proposals. We'll let you know as proposals come in.<br /><br />View it: https://gainpower.org/RFPDetail?id=${rfp.id}<br /><br />GAIN Power`
            : `Hello,<br /><br />Your RFP "${escapeHtml(rfp.title)}" needs a few changes before it can go live:<br /><br />${escapeHtml(reviewNote).replace(/\n/g, '<br />')}<br /><br />Edit and resubmit it: https://gainpower.org/RFPCreate?id=${rfp.id}<br /><br />GAIN Power`,
        });
      } catch (error) {
        console.error('reviewRfp poster message failed', rfp.id, (error as Error)?.message);
      }
    }
    return Response.json({ ok: true, status: decision.status, invited });
  } catch (error) {
    console.error('reviewRfp error', (error as Error)?.message);
    return Response.json({ error: 'Unable to save this decision' }, { status: 500 });
  }
}
