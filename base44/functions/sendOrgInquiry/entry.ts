import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Sends a contact inquiry from a member to an organization's listed contact email.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const org_id = String(body?.org_id || '').trim();
    const name = String(body?.name || user.full_name || '').trim();
    const email = String(body?.email || user.email || '').trim();
    const message = String(body?.message || '').trim();

    if (!org_id || !message) {
      return Response.json({ error: 'org_id and message are required' }, { status: 400 });
    }

    const org = await base44.asServiceRole.entities.Organization.get(org_id).catch(() => null);
    if (!org || !org.contact_email) {
      return Response.json({ error: 'Organization has no contact email' }, { status: 400 });
    }

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: org.contact_email,
      subject: `New inquiry from ${name} via GAINPower`,
      body: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}