import { createClientFromRequest } from 'npm:@base44/sdk@0.8.26';
import { requireAdminAutomation } from '../../shared/automationAuth.ts';
import { sendTransactionalEmail } from '../../shared/transactionalEmails.ts';
import { creatorEmail } from '../../shared/creatorContact.ts';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const { event, data } = await req.json();

    if (event.type !== 'create') {
      return Response.json({ message: 'Ignoring non-create events' });
    }

    const proposalId = event?.entity_id || data?.id;
    if (!proposalId) return Response.json({ message: 'Missing proposal id' });
    const proposal = await base44.asServiceRole.entities.Proposal.get(proposalId).catch(() => null);
    if (!proposal?.rfp_id || proposal.automation_notified_at) {
      return Response.json({ message: 'Proposal missing or already processed' });
    }

    // Get the RFP
    const rfp = await base44.asServiceRole.entities.RFP.get(proposal.rfp_id);
    if (!rfp) {
      return Response.json({ error: 'RFP not found' }, { status: 404 });
    }

    // Recompute rather than increment so retries/replays cannot inflate the count.
    const canonicalProposals = await base44.asServiceRole.entities.Proposal.filter({ rfp_id: rfp.id });
    await base44.asServiceRole.entities.RFP.update(rfp.id, {
      proposal_count: canonicalProposals.length
    });

    // Notify RFP creator — the address is resolved from created_by_id, server-side.
    const creatorAddress = await creatorEmail(base44, rfp);
    if (creatorAddress) {
      await base44.asServiceRole.entities.Notification.create({
        user_email: creatorAddress,
        type: 'rfp_match',
        title: 'New Proposal Received',
        message: `Your RFP "${rfp.title}" received a new proposal from ${proposal.vendor_org_name}.`,
        link: `/RFPDetail?id=${rfp.id}`,
        actor_name: proposal.vendor_org_name,
        actor_avatar: null
      });

      await sendTransactionalEmail(base44, 'rfp_proposal_received', {
        to: creatorAddress,
        vars: { rfp_title: rfp.title, vendor_org_name: proposal.vendor_org_name },
        fallbackSubject: 'New Proposal for RFP: {{rfp_title}}',
        fallbackBody: 'Hello,\n\nYou have received a new proposal for your RFP "{{rfp_title}}" from {{vendor_org_name}}.\n\nLog in to your dashboard to review it.\n\nBest,\nThe Team',
      });
    }

    // Record who posted the RFP on the proposal so the poster can read it, whatever the
    // vendor's client sent. The field is readable only by the poster and admins.
    await base44.asServiceRole.entities.Proposal.update(proposal.id, {
      rfp_owner_email: creatorAddress || null,
      automation_notified_at: new Date().toISOString()
    });

    return Response.json({ message: 'Successfully processed new proposal' });
  } catch (error) {
    console.error('Error processing proposal:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});