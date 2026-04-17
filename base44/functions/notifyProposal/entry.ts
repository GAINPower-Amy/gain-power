import { createClientFromRequest } from 'npm:@base44/sdk@0.8.26';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { event, data } = await req.json();

    if (event.type !== 'create') {
      return Response.json({ message: 'Ignoring non-create events' });
    }

    const proposal = data;

    // Get the RFP
    const rfp = await base44.asServiceRole.entities.RFP.get(proposal.rfp_id);
    if (!rfp) {
      return Response.json({ error: 'RFP not found' }, { status: 404 });
    }

    // Update RFP proposal count
    await base44.asServiceRole.entities.RFP.update(rfp.id, {
      proposal_count: (rfp.proposal_count || 0) + 1
    });

    // Notify RFP creator
    if (rfp.created_by) {
      await base44.asServiceRole.entities.Notification.create({
        user_email: rfp.created_by,
        type: 'rfp_match',
        title: 'New Proposal Received',
        message: `Your RFP "${rfp.title}" received a new proposal from ${proposal.vendor_org_name}.`,
        link: `/RFPDetail?id=${rfp.id}`,
        actor_name: proposal.vendor_org_name,
        actor_avatar: null
      });

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: rfp.created_by,
        subject: `New Proposal for RFP: ${rfp.title}`,
        body: `Hello,\n\nYou have received a new proposal for your RFP "${rfp.title}" from ${proposal.vendor_org_name}.\n\nLog in to your dashboard to review it.\n\nBest,\nThe Team`
      });
    }

    return Response.json({ message: 'Successfully processed new proposal' });
  } catch (error) {
    console.error('Error processing proposal:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});