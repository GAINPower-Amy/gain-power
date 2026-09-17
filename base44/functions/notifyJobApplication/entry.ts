import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
        const { event, data } = await req.json();

        if (event.type !== 'create') return Response.json({ ok: true });

        const applicationId = event?.entity_id || data?.id;
        if (!applicationId) return Response.json({ ok: true, skipped: 'missing_application_id' });
        const application = await base44.asServiceRole.entities.JobApplication.get(applicationId).catch(() => null);
        if (!application?.org_id) return Response.json({ ok: true, skipped: 'application_not_found' });

        // Find org members (owners/admins/editors) to notify
        const memberships = await base44.asServiceRole.entities.OrgMembership.filter({
            org_id: application.org_id,
        });

        const recipientEmails = memberships
            .filter((m) => ['primary_admin', 'owner', 'admin'].includes(m.org_role))
            .map((m) => m.user_email)
            .filter(Boolean);

        // Create at most one notification per recipient/application. The application ID
        // in the link gives us a deterministic replay/idempotency key.
        const notificationLink = `/JobApplications?job_id=${application.job_id}&application_id=${application.id}`;
        await Promise.all(
            recipientEmails.map(async (email) => {
                const existing = await base44.asServiceRole.entities.Notification.filter({
                    user_email: email,
                    type: 'job_application',
                    link: notificationLink,
                });
                if (existing.length) return;
                await base44.asServiceRole.entities.Notification.create({
                    user_email: email,
                    type: 'job_application',
                    title: `New application for "${application.job_title || 'your job'}"`,
                    message: `${application.candidate_name} has applied.`,
                    link: notificationLink,
                    is_read: false,
                });
            })
        );

        return Response.json({ ok: true, notified: recipientEmails.length });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});