import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
        const { event, data } = await req.json();

        // Re-read the canonical profile. Caller-supplied automation payloads are not trusted.
        const profileId = event?.entity_id || data?.id;
        if (event?.type !== 'update' || !profileId) {
            return Response.json({ ok: true, skipped: true });
        }
        const profile = await base44.asServiceRole.entities.MemberProfile.get(profileId).catch(() => null);
        if (!profile || profile.status !== 'approved' || profile.referral_code) {
            return Response.json({ ok: true, skipped: true });
        }

        const email = profile.user_email;
        const name = profile.full_name;
        const member = profile;

        // Auto-generate referral code if missing
        if (!member.referral_code) {
            const prefix = name ? name.replace(/[^A-Z]/gi, "").toUpperCase().slice(0, 4) : "GAIN";
            const randomDigits = Math.floor(1000 + Math.random() * 9000);
            const referralCode = `${prefix}${randomDigits}`;
            await base44.asServiceRole.entities.MemberProfile.update(member.id, { referral_code: referralCode });
        }

        // 1. Send Welcome Email Sequence
        await base44.asServiceRole.integrations.Core.SendEmail({
            to: email,
            subject: `Welcome to the Community, ${name}!`,
            body: `
                <div style="font-family: sans-serif; max-w: 600px; margin: 0 auto; color: #333;">
                    <h1 style="color: #144fd9;">Welcome to GAIN Power!</h1>
                    <p>Hi ${name},</p>
                    <p>Great news — your member profile has been approved! You are now officially part of our professional network.</p>
                    <p>To get the most out of your membership, we've set up a quick checklist for you:</p>
                    <ul>
                        <li><strong>Add a Headshot:</strong> Profiles with photos receive up to 3x more engagement.</li>
                        <li><strong>List Your Skills:</strong> Make it easy for organizations and peers to find you.</li>
                        <li><strong>Explore Jobs & Events:</strong> Dive into the directory and see what's happening.</li>
                    </ul>
                    <p>Log in to your dashboard to see your notifications and complete these steps.</p>
                    <br/>
                    <p>Best,<br/>The GAIN Power Team</p>
                </div>
            `
        });

        // 2. Set up initial profile checklist via Notifications
        const checklistItems = [
            {
                title: "Welcome! Step 1: Upload a headshot 📸",
                message: "Members with complete profiles and headshots get up to 3x more views.",
                link: "/MemberProfileEdit",
                type: "comment"
            },
            {
                title: "Step 2: Add your skills 🛠️",
                message: "Help organizations find you by adding your relevant political and technical skills.",
                link: "/MemberProfileEdit",
                type: "comment"
            },
            {
                title: "Step 3: Connect with peers 🤝",
                message: "Browse the community directory and connect with 3 new people today.",
                link: "/People",
                type: "comment"
            }
        ];

        // Create the notifications
        for (const item of checklistItems) {
            await base44.asServiceRole.entities.Notification.create({
                user_email: email,
                title: item.title,
                message: item.message,
                link: item.link,
                type: item.type,
                is_read: false
            });
        }

        return Response.json({ ok: true, email_sent: true, checklist_created: true });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});