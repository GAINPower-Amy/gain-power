import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
        const payload = await req.json();

        const { event, data } = payload;
        const profileId = event?.entity_id || data?.id;
        if (!profileId) return Response.json({ success: true, skipped: 'missing_profile_id' });

        const profile = await base44.asServiceRole.entities.MemberProfile.get(profileId).catch(() => null);
        if (!profile?.user_email || profile.status !== 'pending_approval' || profile.submission_notified_at) {
            return Response.json({ success: true, skipped: 'profile_not_pending_or_already_notified' });
        }

        const userEmail = profile.user_email;
        const userName = profile.full_name || 'Member';

        // 1. Email to the user confirming submission
        await base44.asServiceRole.integrations.Core.SendEmail({
            to: userEmail,
            subject: "Your GAIN Power profile has been submitted!",
            body: `
Hi ${userName},

Thank you for submitting your GAIN Power member profile! 

Your profile is currently pending review by our team. We'll notify you once it's been approved and you're live in the community.

In the meantime, feel free to explore the directory, browse jobs, and check out upcoming events at gainpower.org.

With gratitude,
The GAIN Power Team
            `.trim()
        });

        // 2. Email to admin notifying of new pending profile
        await base44.asServiceRole.integrations.Core.SendEmail({
            to: "info@gainpower.org",
            subject: `New member profile pending review: ${userName}`,
            body: `
A new member profile has been submitted and is pending approval.

Name: ${userName}
Email: ${userEmail}
Current Title: ${profile.current_title || 'Not provided'}
Current Employer: ${profile.current_employer || 'Not provided'}
Location: ${profile.location || 'Not provided'}

Please log in to the admin panel to review and approve or deny this profile.
            `.trim()
        });

        await base44.asServiceRole.entities.MemberProfile.update(profile.id, {
            submission_notified_at: new Date().toISOString()
        });

        return Response.json({ success: true });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});