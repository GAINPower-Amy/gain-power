import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { approvalRequired, isApprovedMember } from '../../shared/memberApproval.ts';
import { escapeHtml } from '../../shared/security.ts';
import { enforcePublicAccess } from '../../shared/abuseGuard.ts';

// Sends a contact inquiry from a member to an organization's listed contact email.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!isApprovedMember(user)) return approvalRequired();

    // Contact is free on every org page, so cap how many inquiries one caller can send.
    const guard = await enforcePublicAccess(base44, {
      req, requestType: 'org_inquiry', maxRequests: 10, windowMs: 60 * 60 * 1000, restrictedMaxRequests: 3,
    });
    if (!guard.allowed) {
      return Response.json({ error: 'You have sent several messages recently. Please try again later.' }, { status: guard.status || 429 });
    }

    const body = await req.json().catch(() => ({}));
    const org_id = String(body?.org_id || '').trim();
    const message = String(body?.message || '').trim();

    if (!org_id || !message) {
      return Response.json({ error: 'org_id and message are required' }, { status: 400 });
    }

    const org = await base44.asServiceRole.entities.Organization.get(org_id).catch(() => null);
    if (!org || !org.contact_email) {
      return Response.json({ error: 'Organization has no contact email' }, { status: 400 });
    }

    // The sender identity is the authenticated, verified account — never a
    // caller-supplied name/email, so this endpoint can't be used to impersonate
    // a third party to the organization's contact inbox.
    const senderName = String(user.full_name || user.email).trim();
    const senderEmail = String(user.email).trim();

    // SendEmail bodies are rendered as HTML, so every interpolated value is
    // escaped: an inquiry must never be able to place markup or phishing links
    // inside a message that appears to come from GAIN Power.
    const safeMessage = escapeHtml(message.slice(0, 5000)).replace(/\n/g, '<br />');
    const subjectName = senderName.replace(/[\r\n]+/g, ' ').slice(0, 120);

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: org.contact_email,
      subject: `New inquiry from ${subjectName} via GAINPower`,
      body: `Name: ${escapeHtml(senderName)}<br />Email: ${escapeHtml(senderEmail)}<br /><br />Message:<br />${safeMessage}`,
      reply_to: senderEmail,
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}