import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Admin only' }, { status: 403 });

    const body = await req.json();
    const { org_id } = body;
    if (!org_id) return Response.json({ error: 'org_id is required' }, { status: 400 });

    const org = await base44.entities.Organization.get(org_id);
    if (!org) return Response.json({ error: 'Organization not found' }, { status: 404 });

    const contactEmail = org.contact_email;
    if (!contactEmail) return Response.json({ error: 'Organization has no contact email' }, { status: 400 });

    const orgUrl = `https://gainpower.app/org/${org.slug}`;
    const claimUrl = `https://gainpower.app/OrgDashboard`;

    await base44.integrations.Core.SendEmail({
      to: contactEmail,
      subject: `GAIN Power added ${org.org_name} — want to manage your page?`,
      body: `Hi there,

GAIN Power has created a directory profile for **${org.org_name}** on our progressive network.

Your organization's page is live here:
${orgUrl}

We'd love for someone from your team to claim and manage this page. You can:
- Update your mission, services, and team
- Post jobs and events
- Share updates with the progressive community
- Track views and engagement

To claim your page, sign up at GAIN Power with your ${org.website ? org.website.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0] : 'work'} email address and visit your Org Dashboard.

Questions? Reply to this email and we'll help.

— The GAIN Power Team`
    });

    return Response.json({ success: true, sent_to: contactEmail });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});