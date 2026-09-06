import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Notifies an RFP requester that a vendor has submitted a proposal/response.
// The recipient email is sourced from the trusted RFPRequest record (looked up
// by ID), never from caller-supplied email strings, to prevent open-mail-relay abuse.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const rfp_id = String(body?.rfp_id || '').trim();
    const vendor_org_name = String(body?.vendor_org_name || '').trim();
    const vendor_email = String(body?.vendor_email || '').trim();
    const message = String(body?.message || '').trim();
    const proposal_files_count = Number(body?.proposal_files_count || 0);

    if (!rfp_id || !vendor_org_name) {
      return Response.json({ error: 'rfp_id and vendor_org_name are required' }, { status: 400 });
    }

    // Fetch the RFP request from the database; recipient + project title come from the stored record.
    const rfp = await base44.asServiceRole.entities.RFPRequest.get(rfp_id).catch(() => null);
    if (!rfp) return Response.json({ error: 'RFP not found' }, { status: 404 });

    const requester_email = String(rfp.requester_email || '').trim();
    const requester_name = String(rfp.requester_name || '').trim();
    const project_title = String(rfp.project_title || '').trim();

    if (!requester_email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(requester_email)) {
      return Response.json({ error: 'Requester email is missing or invalid' }, { status: 400 });
    }

    const body_text = `Hello ${requester_name},

${vendor_org_name} has submitted a proposal for your project: "${project_title}"

**From:** ${vendor_org_name}
**Contact:** ${vendor_email}

**Message:**
${message}

${proposal_files_count > 0 ? `\n**Attached Files:** ${proposal_files_count} document${proposal_files_count !== 1 ? 's' : ''}` : ''}

Please reply directly to ${vendor_email} to discuss next steps.

---
Sent via GAINPower Vendor Portal`.trim();

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: requester_email,
      subject: `Proposal Received: ${project_title}`,
      body: body_text,
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}