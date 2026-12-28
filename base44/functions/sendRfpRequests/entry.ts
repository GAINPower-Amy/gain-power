import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { approvalRequired, isApprovedMember } from '../../shared/memberApproval.ts';
import { escapeHtml } from '../../shared/security.ts';
import { vendorVisibleContact } from '../../shared/rfpContact.ts';

// Notifies the vendors invited to an RFP by email with a link to submit a
// scored proposal. Recipient emails are sourced from trusted Organization
// records (looked up by ID) and project details from the trusted RFP record,
// never from caller-supplied strings, to prevent open-mail-relay abuse.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!isApprovedMember(user)) return approvalRequired();

    const body = await req.json().catch(() => ({}));
    const rfp_id = String(body?.rfp_id || '').trim();
    const vendor_ids = Array.isArray(body?.vendor_ids) ? body.vendor_ids.map(String) : [];

    if (!rfp_id || vendor_ids.length === 0) {
      return Response.json({ error: 'rfp_id and at least one vendor are required' }, { status: 400 });
    }

    // Load the trusted RFP record for project details + requester contact.
    const rfp = await base44.asServiceRole.entities.RFP.get(rfp_id).catch(() => null);
    if (!rfp) return Response.json({ error: 'RFP not found' }, { status: 404 });

    // Ownership: only the RFP's author (or an admin) may broadcast vendor
    // invitations in its name, so no user can impersonate another org's RFP
    // owner and spam the vendor directory. Mirrors reviewProposal's check.
    const isOwner = rfp.created_by_id === user.id;
    const isAdmin = user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return Response.json({ error: 'You do not have permission to send invitations for this RFP' }, { status: 403 });
    }

    // Abuse limits, so one account can't use RFP invitations to mass-email the directory:
    //  - at most MAX_VENDORS_PER_SEND distinct vendors per send
    //  - only vendors listed on the RFP itself
    //  - invitations go out once per RFP (admins may resend)
    //  - at most MAX_INVITES_PER_DAY invitation emails per poster in 24 hours
    const MAX_VENDORS_PER_SEND = 25;
    const MAX_INVITES_PER_DAY = 75;
    let targetIds = Array.from(new Set(vendor_ids.map((v) => v.trim()).filter(Boolean)));
    if (targetIds.length > MAX_VENDORS_PER_SEND) {
      return Response.json({ error: `You can invite up to ${MAX_VENDORS_PER_SEND} vendors to one RFP.` }, { status: 400 });
    }
    if (Array.isArray(rfp.invited_vendor_ids) && rfp.invited_vendor_ids.length > 0) {
      const listed = new Set(rfp.invited_vendor_ids.map(String));
      targetIds = targetIds.filter((id) => listed.has(id));
    }
    if (targetIds.length === 0) {
      return Response.json({ error: 'None of these vendors are invited on this RFP' }, { status: 400 });
    }
    if (!isAdmin && rfp.vendor_invites_sent_at) {
      return Response.json({ error: 'Invitations for this RFP were already sent.' }, { status: 409 });
    }
    if (!isAdmin) {
      const since = Date.now() - 24 * 60 * 60 * 1000;
      const mine = await base44.asServiceRole.entities.RFP.filter({ created_by_id: user.id }, '-created_date', 200);
      const sentToday = mine
        .filter((r: any) => r.vendor_invites_sent_at && new Date(r.vendor_invites_sent_at).getTime() > since)
        .reduce((sum: number, r: any) => sum + (Number(r.vendor_invite_count) || 0), 0);
      if (sentToday + targetIds.length > MAX_INVITES_PER_DAY) {
        return Response.json({ error: 'Daily invitation limit reached. Please try again tomorrow or contact GAIN Power.' }, { status: 429 });
      }
    }
    // Claim the send before emailing so a repeated or parallel call can't send twice.
    await base44.asServiceRole.entities.RFP.update(rfp_id, {
      vendor_invites_sent_at: new Date().toISOString(),
      vendor_invite_count: targetIds.length,
    });

    const project_title = String(rfp.title || '').trim();
    const project_description = String(rfp.description || '').trim();
    if (!project_title) {
      return Response.json({ error: 'RFP is missing a title' }, { status: 400 });
    }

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
    const proposal_url = `https://gainpower.org/RFPDetail?id=${rfp_id}`;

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

      await base44.asServiceRole.integrations.Core.SendEmail({
        to,
        subject: `RFP Invitation: ${project_title}`,
        body: body_text,
      });
      sent++;
    }

    // Record the broadcast so the RFP portal shows how many vendors were notified.
    await base44.asServiceRole.entities.RFP.update(rfp_id, {
      broadcast_count: sent,
      vendor_invite_count: sent,
    }).catch(() => {});

    return Response.json({ success: true, sent });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}