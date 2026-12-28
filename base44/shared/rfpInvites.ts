import { escapeHtml } from './security.ts';
import { vendorVisibleContact } from './rfpContact.ts';

export const MAX_INVITED_VENDORS = 25;

export const invitedVendorIds = (rfp: any): string[] =>
  Array.from(new Set((Array.isArray(rfp?.invited_vendor_ids) ? rfp.invited_vendor_ids : [])
    .map((id: unknown) => String(id || '').trim()).filter(Boolean)));

// Emails the vendors invited on an RFP. Callers must have confirmed that staff
// approved it. Recipients come from Organization records and project details from
// the stored RFP, never from a caller, so this can't be used as an open mail relay.
export async function sendVendorInvites(base44: any, rfp: any): Promise<number> {
  const targetIds = invitedVendorIds(rfp).slice(0, MAX_INVITED_VENDORS);
  if (!targetIds.length) return 0;

  const project_title = String(rfp.title || '').trim();
  const project_description = String(rfp.description || '').trim();

  // The poster's name and email reach vendors only when the poster chose to
  // share them. The project still goes out either way, so a poster who keeps
  // their details private is not cut off from receiving proposals.
  const contact = vendorVisibleContact(rfp);
  const requester_org = String(rfp.organization_name || '').trim();
  const requester_label = contact.name
    ? `${contact.name}${requester_org ? ` at ${requester_org}` : ''}`
    : requester_org || 'a GAIN Power member organization';
  const contact_block = contact.email
    ? `**Contact Information:**\n${escapeHtml(contact.name || requester_org)}\n${escapeHtml(contact.email)}\n\n`
    : '';
  const budget_range = String(rfp.budget_range || 'Not specified');
  const timeline = String(rfp.timeline || 'Not specified');
  const deadline = rfp.deadline ? new Date(rfp.deadline).toLocaleDateString() : 'Not specified';
  const proposal_url = `https://gainpower.org/RFPDetail?id=${rfp.id}`;

  // Fetch vendor organizations from the database by trusted IDs only.
  const orgs = await base44.asServiceRole.entities.Organization.filter({
    id: { $in: targetIds },
  });
  const orgById = new Map((orgs || []).map((o) => [o.id, o]));

  let sent = 0;
  for (const id of targetIds) {
    const vendor = orgById.get(id);
    if (!vendor) continue;
    const to = String(vendor.contact_email || '').trim();
    if (!to || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) continue;

    const body_text = `Hello ${escapeHtml(vendor.org_name || 'there')} team,

You've been invited to submit a proposal for a project from ${escapeHtml(requester_label)}.

**Project:** ${escapeHtml(project_title)}

**Description:**
${escapeHtml(project_description)}

**Budget Range:** ${escapeHtml(budget_range)}
**Timeline:** ${escapeHtml(timeline)}
**Proposal Deadline:** ${escapeHtml(deadline)}

${contact_block}Submit your proposal and review the scoring rubric on GAIN:
${proposal_url}

---
This invitation was sent via GAIN Power Marketplace`.trim();

    // One refused address must not stop the rest.
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to,
        subject: `RFP Invitation: ${project_title}`,
        body: body_text,
      });
      sent++;
    } catch (error) {
      console.error('RFP invitation failed', rfp.id, id, (error as Error)?.message);
    }
  }
  return sent;
}
