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

        // Process referral if approved
        if (action === 'approve' && application.referred_by) {
            const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ referral_code: application.referred_by });
            if (profiles.length > 0) {
                const referrer = profiles[0];
                const existingReferral = await base44.asServiceRole.entities.Referral.filter({ application_id: application.id });
                
                if (existingReferral.length === 0) {
                    // Create Referral record
                    await base44.asServiceRole.entities.Referral.create({
                        referrer_email: referrer.user_email,
                        referred_email: application.email,
                        referred_name: application.full_name,
                        application_id: application.id,
                        status: "approved",
                        points_awarded: 10
                    });

                    // Add 10 points
                    const newPoints = (referrer.referral_points || 0) + 10;
                    await base44.asServiceRole.entities.MemberProfile.update(referrer.id, {
                        referral_points: newPoints
                    });

                    // Auto-generate 20% discount coupon
                    const code = "REF-" + Math.random().toString(36).slice(2, 6).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
                    await base44.asServiceRole.entities.Coupon.create({
                        code,
                        discount_type: "percentage",
                        discount_value: 20,
                        applies_to: "all",
                        max_uses: 1,
                        current_uses: 0,
                        status: "active",
                        description: "Referral reward — 20% off"
                    });

                    // Create ReferralRedemption record
                    await base44.asServiceRole.entities.ReferralRedemption.create({
                        referrer_email: referrer.user_email,
                        points_spent: 0,
                        discount_code: code,
                        discount_value: "20% off",
                        status: "active",
                        notes: "Auto-reward for successful referral"
                    });

                    // Send Notification
                    await base44.asServiceRole.entities.Notification.create({
                        user_email: referrer.user_email,
                        type: "comment",
                        title: "You earned a referral reward!",
                        message: `Someone you referred just joined GAIN Power! You've earned 10 points and a 20% discount code: ${code}`,
                        is_read: false
                    });
                }
            }
        }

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