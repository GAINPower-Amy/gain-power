import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { sendTransactionalEmail } from '../../shared/transactionalEmails.ts';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        
        if (user?.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        const { applicationId, action } = await req.json().catch(() => ({}));
        if (!applicationId || !['approve', 'deny'].includes(action)) {
            return Response.json({ error: 'applicationId and a valid action are required' }, { status: 400 });
        }

        const status = action === 'approve' ? 'approved' : 'denied';
        const application = await base44.asServiceRole.entities.AccessApplication.get(applicationId).catch(() => null);
        if (!application) return Response.json({ error: 'Application not found' }, { status: 404 });
        // Two admins can have the same person open. The second decision must not email them again.
        if (application.status !== 'pending') {
            return Response.json({ error: 'Someone already decided on this application. Refresh to see the latest.' }, { status: 409 });
        }

        const emails = [...new Set([application.email, String(application.email || '').trim().toLowerCase()])].filter(Boolean);
        const existingMembers = await base44.asServiceRole.entities.MemberProfile.filter({ user_email: { $in: emails } });

        // Create MemberProfile when admin approves
        if (action === 'approve') {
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
                // Their own profile wins: the application only fills in what they left blank.
                const current = existingMembers[0];
                const blank = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);
                const patch = Object.fromEntries(Object.entries(profileData).filter(([key, value]) => !blank(value) && blank(current[key])));
                patch.crm_tags = [...new Set([...(current.crm_tags || []), ...profileData.crm_tags])];
                patch.status = 'approved';
                await base44.asServiceRole.entities.MemberProfile.update(current.id, patch);
            }

            await base44.asServiceRole.entities.Badge.create({
                user_email: application.email,
                badge_name: "Welcome to the Movement",
                category: "community_contribution",
                description: "Joined GAIN Power network",
                earned_at: new Date().toISOString()
            });
        }

        // A denied applicant can also have a profile still waiting. An approved member keeps theirs.
        if (action === 'deny') {
            for (const member of existingMembers.filter((m) => m.status === 'pending_approval')) {
                await base44.asServiceRole.entities.MemberProfile.update(member.id, { status: 'denied' });
            }
        }

        // Close this application and any repeats from the same person.
        const repeats = await base44.asServiceRole.entities.AccessApplication.filter({ email: { $in: emails }, status: 'pending' });
        for (const id of new Set([application.id, ...repeats.map((a) => a.id)])) {
            await base44.asServiceRole.entities.AccessApplication.update(id, { status });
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