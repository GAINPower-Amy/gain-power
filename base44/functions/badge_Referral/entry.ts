import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

async function awardBadge(base44, params) {
    const { user_email, badge_name, badge_icon, category, description } = params;
    if (!user_email) return;
    const existing = await base44.asServiceRole.entities.Badge.filter({ user_email, badge_name });
    if (existing.length > 0) return false;
    
    await base44.asServiceRole.entities.Badge.create({
        user_email, badge_name, badge_icon: badge_icon || "🏆", category, description, earned_at: new Date().toISOString()
    });
    await base44.asServiceRole.entities.Notification.create({
        user_email, type: "badge", title: "You earned a new badge!", message: `You earned the '${badge_name}' badge. ${description}`, link: `/member/${encodeURIComponent(user_email)}`, is_read: false, actor_name: "System", actor_avatar: badge_icon || "🏆"
    });
    return true;
}

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { event, data } = await req.json();
        
        if (!data) return Response.json({ success: true });

        if (data.status === "approved") {
            await awardBadge(base44, {
                user_email: data.referrer_email,
                badge_name: "Recruiter",
                badge_icon: "📣",
                category: "community_contribution",
                description: "You brought someone new into the movement."
            });
            
            const approvedReferrals = await base44.asServiceRole.entities.Referral.filter({ referrer_email: data.referrer_email, status: "approved" });
            if (approvedReferrals.length >= 5) {
                await awardBadge(base44, {
                    user_email: data.referrer_email,
                    badge_name: "Movement Builder",
                    badge_icon: "🏗️",
                    category: "leadership",
                    description: "You've recruited 5 people into GAIN Power. The movement is stronger because of you."
                });
            }
        }
        return Response.json({ success: true });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});