import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { escapeHtml } from '../../shared/security.ts';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();

    // Accept org_id from manual calls OR entity_id from automation payloads
    const org_id = body.org_id || body.event?.entity_id;
    if (!org_id) return Response.json({ error: 'org_id is required' }, { status: 400 });

    const systemKey = null; // scheduled runs authenticate as an admin session
    const suppliedKey = req.headers.get('x-gain-system-key');
    let user = null;
    try { user = await base44.auth.me(); } catch (_) {}
    const isAdmin = user?.role === 'admin';
    const isSystem = !!systemKey && suppliedKey === systemKey;
    if (!isAdmin && !isSystem) {
      return Response.json({ error: 'Admin or system authorization required' }, { status: 403 });
    }

    const org = await base44.asServiceRole.entities.Organization.get(org_id);

    if (!org) return Response.json({ error: 'Organization not found' }, { status: 404 });

    const contactEmail = org.contact_email;
    if (!contactEmail) return Response.json({ error: 'Organization has no contact email' }, { status: 400 });

    // Skip if the org has already been claimed
    if (org.claim_status && org.claim_status !== 'unclaimed') {
      return Response.json({ skipped: true, reason: 'Organization already claimed' });
    }

    const orgUrl = `https://gainpower.org/org/${org.slug}`;

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: contactEmail,
      subject: `${org.org_name} has been added to GAIN Power — claim your profile`,
      body: `Hi there,

GAIN Power has added **${escapeHtml(org.org_name)}** to our network of progressive organizations and vendors. Your directory profile is now live and visible to thousands of campaigns, nonprofits, and advocacy professionals.

View your page: ${orgUrl}

Claiming your profile lets you:
• Update your services, team, and contact info
• Post jobs and events
• Share updates with the community
• Track views, clicks, and inquiries

To claim this page, create a GAIN Power account with your ${org.website ? org.website.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0] : 'work'} email address, then visit your Org Dashboard — you'll see ${org.org_name} ready for you to manage.

Questions? Just reply to this email.

— The GAIN Power Team`
    });

    return Response.json({ success: true, sent_to: contactEmail });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});