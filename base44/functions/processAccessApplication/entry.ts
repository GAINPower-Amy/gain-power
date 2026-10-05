import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { sendTransactionalEmail } from '../../shared/transactionalEmails.ts';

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

        // Create MemberProfile when admin approves
        if (action === 'approve') {
            const existingMembers = await base44.asServiceRole.entities.MemberProfile.filter({ user_email: application.email });
            const profileData = {
                full_name: application.full_name,
                phone_number: application.phone_number,
                current_title: application.current_role,
                current_employer: application.organization,
                democracy_involvement: application.democracy_involvement,
                screening_how_heard: application.how_heard,
                linkedin_url: application.linkedin_url,
                experience_level: application.experience_level,
                gain_looking_for: application.gain_looking_for,
                gain_offering: application.gain_offering,
                skills: application.skills_text ? application.skills_text.split(',').map(s => s.trim()).filter(Boolean) : [],
                status: "approved",
                crm_tags: application.tier === "Fast-track" ? ["domain-fast-track"] : []
            };

            if (existingMembers.length === 0) {
                await base44.asServiceRole.entities.MemberProfile.create({
                    user_email: application.email,
                    alternate_emails: [],
                    onboarding_complete: false,
                    ...profileData
                });
            } else {
                // A real authenticated User may already have a profile shell. Approval must upgrade it,
                // not leave the User stuck in pending_approval merely because the profile exists.
                await base44.asServiceRole.entities.MemberProfile.update(existingMembers[0].id, profileData);
            }

            await base44.asServiceRole.entities.Badge.create({
                user_email: application.email,
                badge_name: "Welcome to the Movement",
                category: "community_contribution",
                description: "Joined GAIN Power network",
                earned_at: new Date().toISOString()
            });
        }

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

                    // Auto-generate 20% discount coupon with strong entropy so
                    // the code isn't guessable (Math.random codes could be
                    // brute-forced for the 20% discount).
                    const code = "REF-" + crypto.randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase();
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

        // Send email notification — copy lives in the Transactional Emails admin library
        await sendTransactionalEmail(base44, action === 'approve' ? 'application_approved' : 'application_denied', {
            to: application.email,
            vars: { full_name: application.full_name },
            fallbackSubject: action === 'approve' ? 'Your GAIN Power Application has been Approved!' : 'Update on your GAIN Power Application',
            fallbackBody: 'Hi {{full_name}},\n\n' +
                (action === 'approve'
                    ? 'Great news! Your application to join GAIN Power has been approved. If you already created your GAIN Power login, sign in and your approved member profile will be connected automatically. If you have not created a login yet, complete registration using this email address.'
                    : 'Thank you for applying to GAIN Power. Unfortunately, we are unable to approve your application at this time.') +
                '\n\nBest,\nThe GAIN Power Team'
        });

        return Response.json({ success: true, application });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});