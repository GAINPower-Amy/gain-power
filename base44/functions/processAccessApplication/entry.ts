import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        
        if (user?.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        const { applicationId, action } = await req.json();

        // Update application status
        const status = action === 'approve' ? 'approved' : 'denied';
        const application = await base44.asServiceRole.entities.AccessApplication.update(applicationId, { status });

        // Send email notification
        const subject = action === 'approve' ? 'Your GAIN Power Application has been Approved!' : 'Update on your GAIN Power Application';
        const body = action === 'approve' ? 
            `Hi ${application.full_name},\n\nGreat news! Your application to join GAIN Power has been approved. You can now log in to the platform and start connecting.\n\nBest,\nThe GAIN Power Team` :
            `Hi ${application.full_name},\n\nThank you for applying to GAIN Power. Unfortunately, we are unable to approve your application at this time.\n\nBest,\nThe GAIN Power Team`;

        await base44.asServiceRole.integrations.Core.SendEmail({
            to: application.email,
            subject,
            body
        });

        return Response.json({ success: true, application });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});