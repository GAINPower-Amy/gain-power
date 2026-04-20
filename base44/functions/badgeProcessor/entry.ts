import { createClientFromRequest } from 'npm:@base44/sdk@0.8.26';

export const BADGES = {
  WELCOME: { name: "Welcome to the Movement", icon: "⭐", category: "program_completion", desc: "You're officially part of the GAIN Power community." },
  PROFILE: { name: "Profile Complete", icon: "✅", category: "skill_achievement", desc: "Your profile is fully set up and ready to be found." },
  CONNECTOR: { name: "Connector", icon: "🤝", category: "community_contribution", desc: "You made your first connection on GAIN Power." },
  RECRUITER: { name: "Recruiter", icon: "📣", category: "community_contribution", desc: "You brought someone new into the movement." },
  MOVEMENT_BUILDER: { name: "Movement Builder", icon: "🔥", category: "leadership", desc: "You've recruited 5 people into GAIN Power. The movement is stronger because of you." },
  EVENT_GOER: { name: "Event Goer", icon: "🎟️", category: "program_completion", desc: "You showed up. That's how movements are built." },
  THOUGHT_LEADER: { name: "Thought Leader", icon: "💡", category: "skill_achievement", desc: "You shared your expertise with the GAIN Power community." },
  SKILL_MAGNET: { name: "Skill Magnet", icon: "🧲", category: "skill_achievement", desc: "Your peers recognize your skills." },
  ROOTSCAMPER: { name: "RootsCamper", icon: "⛺", category: "program_completion", desc: "You're part of the RootsCamp community." }
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json();
    const { event, data } = payload;
    
    if (!event || !data) return new Response("OK");

    const entityName = event.entity_name;

    async function award(userEmail, badgeKey) {
      if (!userEmail) return;
      const bInfo = BADGES[badgeKey];
      
      const existing = await base44.asServiceRole.entities.Badge.filter({ user_email: userEmail, badge_name: bInfo.name });
      if (existing.length > 0) return;
      
      await base44.asServiceRole.entities.Badge.create({
        user_email: userEmail,
        badge_name: bInfo.name,
        badge_icon: bInfo.icon,
        category: bInfo.category,
        description: bInfo.desc,
        earned_at: new Date().toISOString()
      });
      
      await base44.asServiceRole.entities.Notification.create({
        user_email: userEmail,
        type: "badge",
        title: "You earned a new badge!",
        message: `You earned the '${bInfo.name}' badge. ${bInfo.desc}`,
        link: `/member/${encodeURIComponent(userEmail)}`
      });
    }

    if (entityName === "MemberProfile") {
      if (data.status === "approved") {
        await award(data.user_email, 'WELCOME');
      }
      if (data.headshot && data.bio && data.current_title && data.current_employer && data.linkedin_url && data.skills && data.skills.length > 0 && data.location) {
        await award(data.user_email, 'PROFILE');
      }
    }
    
    if (entityName === "Connection") {
      if (data.status === "accepted") {
        await award(data.requester_email, 'CONNECTOR');
        await award(data.recipient_email, 'CONNECTOR');
      }
    }

    if (entityName === "Referral") {
      if (data.status === "approved" && data.referrer_email) {
        await award(data.referrer_email, 'RECRUITER');
        const refs = await base44.asServiceRole.entities.Referral.filter({ referrer_email: data.referrer_email, status: "approved" });
        if (refs.length >= 5) {
          await award(data.referrer_email, 'MOVEMENT_BUILDER');
        }
      }
    }

    if (entityName === "EventRSVP") {
      await award(data.user_email, 'EVENT_GOER');
    }

    if (entityName === "ThoughtLeadership") {
      if (data.status === "published" || !data.status) {
        await award(data.author_email || data.user_email, 'THOUGHT_LEADER');
      }
    }

    if (entityName === "SkillEndorsement") {
      if (data.recipient_email) {
        const ends = await base44.asServiceRole.entities.SkillEndorsement.filter({ recipient_email: data.recipient_email });
        if (ends.length >= 3) {
          await award(data.recipient_email, 'SKILL_MAGNET');
        }
      }
    }

    if (entityName === "LearningEnrollment") {
      if (data.program_type === "rootscamp") {
        await award(data.user_email, 'ROOTSCAMPER');
      }
    }

    return new Response("OK");
  } catch (error) {
    console.error(error);
    return new Response(error.message, { status: 500 });
  }
});