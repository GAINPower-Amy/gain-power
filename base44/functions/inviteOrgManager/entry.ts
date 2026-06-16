import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();

    // Accept org_id from manual calls OR entity_id from automation payloads
    const org_id = body.org_id || body.event?.entity_id;
    if (!org_id) return Response.json({ error: 'org_id is required' }, { status: 400 });

    // Manual calls require admin; automations run as service role
    const isAutomation = !!body.event;
    if (!isAutomation) {
      const user = await base44.auth.me();
      if (!user || user.role !== 'admin') {
        return Response.json({ error: 'Admin only' }, { status: 403 });
      }
    }

    const org = isAutomation
      ? await base44.asServiceRole.entities.Organization.get(org_id)
      : await base44.entities.Organization.get(org_id);

    if (!org) return Response.json({ error: 'Organization not found' }, { status: 404 });

    const contactEmail = org.contact_email;
    if (!contactEmail) return Response.json({ error: 'Organization has no contact email' }, { status: 400 });

    // Skip if the org has already been claimed
    if (org.claim_status && org.claim_status !== 'unclaimed') {
      return Response.json({ skipped: true, reason: 'Organization already claimed' });
    }

    const orgUrl = `https://gainpower.app/org/${org.slug}`;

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