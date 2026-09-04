import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Sends RFP notification emails to a selected set of vendors from the directory.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const vendors = Array.isArray(body?.vendors) ? body.vendors : [];
    const project_title = String(body?.project_title || '').trim();
    const project_description = String(body?.project_description || '').trim();
    const budget_range = String(body?.budget_range || 'Not specified');
    const timeline = String(body?.timeline || 'Not specified');
    const deadline = body?.deadline ? new Date(body.deadline).toLocaleDateString() : 'Not specified';
    const requester_org = String(body?.requester_org || '').trim();
    const requester_name = user.full_name || user.email;
    const requester_email = user.email;

    if (!project_title || vendors.length === 0) {
      return Response.json({ error: 'Project title and at least one vendor are required' }, { status: 400 });
    }

    let sent = 0;
    for (const vendor of vendors) {
      const to = String(vendor?.contact_email || '').trim();
      if (!to || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) continue;
      const body_text = `Hello ${vendor.org_name || 'there'} team,

You've received a new request for proposal from ${requester_name}${requester_org ? ` at ${requester_org}` : ''}.

**Project:** ${project_title}

**Description:**
${project_description}

**Budget Range:** ${budget_range}
**Timeline:** ${timeline}
**Proposal Deadline:** ${deadline}

**Contact Information:**
${requester_name}
${requester_email}

Please respond directly to ${requester_email} with your proposal.

---
This RFP was sent via GAINPower Directory`.trim();

      await base44.asServiceRole.integrations.Core.SendEmail({
        to,
        subject: `New RFP: ${project_title}`,
        body: body_text,
      });
      sent++;
    }

    return Response.json({ success: true, sent });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}