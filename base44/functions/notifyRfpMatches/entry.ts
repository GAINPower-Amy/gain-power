import { createClientFromRequest } from 'npm:@base44/sdk@0.8.26';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
import { escapeHtml } from '../../shared/security.ts';
import { creatorEmail } from '../../shared/creatorContact.ts';
import { vendorVisibleContact } from '../../shared/rfpContact.ts';
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const { event, data, old_data } = await req.json();
    const rfpId = event?.entity_id || data?.id;
    const rfp = rfpId ? await base44.asServiceRole.entities.RFP.get(rfpId).catch(() => null) : null;

    if (!rfp || rfp.status !== 'active') {
      return Response.json({ message: 'RFP is not active' });
    }

    // Canonical idempotency marker: do not trust caller-supplied old_data to decide
    // whether this RFP has already been broadcast.
    if (rfp.broadcast_notified_at) {
      return Response.json({ message: 'RFP broadcast already processed' });
    }

    const targetOrgTypes = rfp.target_org_types || [];
    const targetServices = rfp.target_services || [];

    if (targetOrgTypes.length === 0 && targetServices.length === 0) {
      return Response.json({ message: 'No target criteria specified' });
    }

    // Fetch all approved organizations
    const orgs = await base44.asServiceRole.entities.Organization.filter({
      $and: [
        { status: { $nin: ['archived'] } },
        { listing_status: { $nin: ['archived', 'removed'] } },
        { $or: [{ listing_status: 'public' }, { status: 'approved' }] }
      ]
    });
    
    // Find matches
    // Vendors invited by name already got their own invitation.
    const invited = new Set((rfp.invited_vendor_ids || []).map(String));
    const matchedOrgs = orgs.filter(org => {
      if (invited.has(org.id)) return false;
      // 1. Match by org_type
      if (targetOrgTypes.length > 0 && org.org_type && targetOrgTypes.includes(org.org_type)) {
        return true;
      }
      
      // 2. Match by services/tags/categories
      if (targetServices.length > 0) {
        const orgTags = [
          ...(org.tags || []),
          ...(org.categories || []),
          ...(org.tactics_programs || [])
        ];
        
        if (targetServices.some(service => orgTags.includes(service))) {
          return true;
        }
      }
      
      return false;
    });

    if (matchedOrgs.length === 0) {
      return Response.json({ message: 'No organizations matched', matchedCount: 0 });
    }

    let totalNotified = 0;

    // Cap the automatic match broadcast so a single RFP can't email the whole directory.
    const MAX_MATCH_BROADCAST = 50;
    const recipients = matchedOrgs.slice(0, MAX_MATCH_BROADCAST);

    // Claim the broadcast before emailing, so a second trigger can't send it twice.
    await base44.asServiceRole.entities.RFP.update(rfp.id, { broadcast_notified_at: new Date().toISOString() });

    for (const org of recipients) {
      const memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: org.id });
      const admins = memberships.filter(m => ['primary_admin', 'owner', 'admin'].includes(m.org_role));
      
      const emailsToNotify = new Set();
      if (admins.length > 0) {
        admins.forEach(a => { if (a.user_email) emailsToNotify.add(a.user_email); });
      } else {
        // The org's creator is reached through created_by_id, resolved server-side.
        const orgOwner = await creatorEmail(base44, org);
        if (orgOwner) emailsToNotify.add(orgOwner);
        if (org.contact_email) emailsToNotify.add(org.contact_email);
      }

      for (const email of emailsToNotify) {
        // Create in-app notification
        await base44.asServiceRole.entities.Notification.create({
          user_email: email,
          type: 'rfp_match',
          title: 'New RFP Opportunity',
          message: `A new RFP "${rfp.title}" matches your organization's services.`,
          link: `/RFPDetail?id=${rfp.id}`,
          // Shown to the vendor, so the poster's name appears only if shared.
          actor_name: rfp.organization_name || vendorVisibleContact(rfp).name || 'GAIN Power',
          actor_avatar: null
        });

        // Send email
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: email,
          subject: `New RFP Match: ${rfp.title}`,
          body: `Hello,\n\nA new RFP has been posted that matches your organization's services:\n\n**${escapeHtml(rfp.title)}**\nBudget: ${escapeHtml(rfp.budget_range || 'Unspecified')}\nDeadline: ${rfp.deadline ? new Date(rfp.deadline).toLocaleDateString() : 'Unspecified'}\n\nReview the full details and submit a proposal on your dashboard.\n\nBest,\nThe Team`
        });
      }
      totalNotified++;
    }

    await base44.asServiceRole.entities.RFP.update(rfp.id, {
      broadcast_count: totalNotified + (Number(rfp.vendor_invite_count) || 0)
    });

    return Response.json({ 
      message: 'Successfully notified matched organizations', 
      matchedCount: matchedOrgs.length, 
      notifiedCount: totalNotified,
      capped: matchedOrgs.length > MAX_MATCH_BROADCAST 
    });
  } catch (error) {
    console.error('Error notifying RFP matches:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});