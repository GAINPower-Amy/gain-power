import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

async function awardBadgeIfNotExists(base44, user_email, badge_name, badge_icon, category, description) {
  const existing = await base44.asServiceRole.entities.Badge.filter({ user_email, badge_name });
  if (existing.length === 0) {
    await base44.asServiceRole.entities.Badge.create({
      user_email,
      badge_name,
      badge_icon,
      category,
      description,
      earned_at: new Date().toISOString()
    });
    await base44.asServiceRole.entities.Notification.create({
      user_email,
      type: "comment",
      title: "You earned a new badge!",
      message: `You earned the '${badge_name}' badge. ${description}`,
      is_read: false
    });
  }
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json();
    const { event, data, old_data } = payload;
    
    if (!event || !data) return Response.json({ success: true });

    if (event.entity_name === 'MemberProfile') {
      if (data.status === 'approved' && old_data?.status !== 'approved') {
        await awardBadgeIfNotExists(
          base44, 
          data.user_email, 
          "Welcome to the Movement", 
          "⭐", 
          "program_completion", 
          "You're officially part of the GAIN Power community."
        );
      }
    }

    if (event.entity_name === 'Connection') {
      if (data.status === 'accepted' && old_data?.status !== 'accepted') {
        // Award to the requester
        await awardBadgeIfNotExists(
          base44, 
          data.requester_email, 
          "Connector", 
          "🤝", 
          "community_contribution", 
          "You made your first connection on GAIN Power."
        );
        // Award to the recipient
        await awardBadgeIfNotExists(
          base44, 
          data.recipient_email, 
          "Connector", 
          "🤝", 
          "community_contribution", 
          "You made your first connection on GAIN Power."
        );
      }
    }

    if (event.entity_name === 'Referral') {
      if (data.status === 'approved' && old_data?.status !== 'approved') {
        // Recruiter
        await awardBadgeIfNotExists(
          base44, 
          data.referrer_email, 
          "Recruiter", 
          "📢", 
          "community_contribution", 
          "You brought someone new into the movement."
        );
        
        // Movement Builder
        const referrals = await base44.asServiceRole.entities.Referral.filter({ referrer_email: data.referrer_email, status: 'approved' });
        if (referrals.length >= 5) {
          await awardBadgeIfNotExists(
            base44, 
            data.referrer_email, 
            "Movement Builder", 
            "🏗️", 
            "leadership", 
            "You've recruited 5 people into GAIN Power. The movement is stronger because of you."
          );
        }
      }
    }

    if (event.entity_name === 'EventRSVP') {
      if (event.type === 'create') {
        await awardBadgeIfNotExists(
          base44, 
          data.user_email, 
          "Event Goer", 
          "🎟️", 
          "program_completion", 
          "You showed up. That's how movements are built."
        );
      }
    }

    if (event.entity_name === 'ThoughtLeadership') {
      if (data.status === 'published' && old_data?.status !== 'published') {
        await awardBadgeIfNotExists(
          base44, 
          data.author_email, 
          "Thought Leader", 
          "💡", 
          "skill_achievement", 
          "You shared your expertise with the GAIN Power community."
        );
      }
    }

    if (event.entity_name === 'SkillEndorsement') {
      if (event.type === 'create') {
        const endorsements = await base44.asServiceRole.entities.SkillEndorsement.filter({ recipient_email: data.recipient_email });
        if (endorsements.length >= 3) {
          await awardBadgeIfNotExists(
            base44, 
            data.recipient_email, 
            "Skill Magnet", 
            "🧲", 
            "skill_achievement", 
            "Your peers recognize your skills."
          );
        }
      }
    }

    if (event.entity_name === 'LearningEnrollment') {
      if (event.type === 'create' && data.program_type === 'rootscamp') {
        await awardBadgeIfNotExists(
          base44, 
          data.user_email, 
          "RootsCamper", 
          "🏕️", 
          "program_completion", 
          "You're part of the RootsCamp community."
        );
      }
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});