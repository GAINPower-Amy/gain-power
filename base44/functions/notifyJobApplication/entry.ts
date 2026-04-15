import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { event, data } = await req.json();

        if (event.type !== 'create') return Response.json({ ok: true });

        const application = data;
        if (!application?.org_id) return Response.json({ ok: true });

        // Find org members (owners/admins/editors) to notify
        const memberships = await base44.asServiceRole.entities.OrgMembership.filter({
            org_id: application.org_id,
        });

        const recipientEmails = memberships
            .filter((m) => ['owner', 'admin', 'editor'].includes(m.org_role))
            .map((m) => m.user_email)
            .filter(Boolean);

        // Create a notification for each recipient
        await Promise.all(
            recipientEmails.map((email) =>
                base44.asServiceRole.entities.Notification.create({
                    user_email: email,
                    type: 'job_application',
                    title: `New application for "${application.job_title || 'your job'}"`,
                    message: `${application.candidate_name} has applied.`,
                    link: `/JobApplications?job_id=${application.job_id}`,
                    is_read: false,
                })
            )
        );

        return Response.json({ ok: true, notified: recipientEmails.length });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});