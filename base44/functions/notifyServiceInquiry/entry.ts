import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { requireAdminAutomation } from '../../shared/automationAuth.ts';
import { sendTransactionalEmail } from '../../shared/transactionalEmails.ts';

// Fires on ServiceInquiry create (entity automation). Notifies the org's
// management team by email + in-app Notification so directory "Request Intro"
// leads don't pile up unseen in the Vendor Dashboard inbox.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const body = await req.json();
    const event = body?.event;
    if (!event || event.type !== 'create') {
      return Response.json({ message: 'Ignoring non-create event' });
    }

    const inquiryId = event?.entity_id || body?.data?.id;
    if (!inquiryId) return Response.json({ message: 'Missing inquiry id' });

    // Fetch fresh (payload may be omitted when too large) and guard replays.
    const inquiry = await base44.asServiceRole.entities.ServiceInquiry.get(inquiryId).catch(() => null);
    if (!inquiry) return Response.json({ message: 'Inquiry not found' });
    if (inquiry.notified_at) return Response.json({ message: 'Already notified' });

    const org = await base44.asServiceRole.entities.Organization.get(inquiry.org_id).catch(() => null);
    if (!org) return Response.json({ message: 'Org not found' });

    const memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: inquiry.org_id });
    const adminRoles = ['primary_admin', 'owner', 'admin'];
    const admins = memberships.filter((m) => adminRoles.includes(m.org_role) && m.user_email);
    if (admins.length === 0) return Response.json({ message: 'No admins to notify' });

    const senderLine = inquiry.sender_name
      ? `${inquiry.sender_name} <${inquiry.sender_email}>`
      : inquiry.sender_email;
    const messageBody = inquiry.message || inquiry.description || '(no message provided)';
    const dashboardPath = '/VendorDashboard';
    const appUrl = 'https://gain-org-link.base44.app';
    const dashboardLink = appUrl ? appUrl + dashboardPath : dashboardPath;



    const summary = `Inquiry from ${senderLine}`;

    for (const admin of admins) {
      await base44.asServiceRole.entities.Notification.create({
        user_email: admin.user_email,
        type: 'service_inquiry',
        title: `New Service Inquiry for ${org.org_name}`,
        message: messageBody,
        link: dashboardPath,
        actor_name: inquiry.sender_name || inquiry.sender_email,
      });
      await sendTransactionalEmail(base44, 'service_inquiry_alert', {
        to: admin.user_email,
        vars: { org_name: org.org_name, sender: senderLine, message: messageBody, dashboard_link: dashboardLink },
        fallbackSubject: 'New Service Inquiry for {{org_name}}',
        fallbackBody: 'Hello,\n\nYour organization {{org_name}} received a new service inquiry via the GAIN Power directory.\n\nFrom: {{sender}}\n\nMessage:\n{{message}}\n\nView and reply in your Vendor Dashboard:\n{{dashboard_link}}\n\n— GAIN Power',
      }).catch((e) => console.error('SendEmail failed for', admin.user_email, e?.message));
    }

    await base44.asServiceRole.entities.ServiceInquiry.update(inquiryId, {
      notified_at: new Date().toISOString(),
    });

    return Response.json({ message: `Notified ${admins.length} admin(s)` });
  } catch (error) {
    console.error('notifyServiceInquiry error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}