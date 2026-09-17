import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
async function awardBadgeIfNotExists(base44, user_email, badge_name, badge_icon, category, description) {
  if (!user_email) return;
  const existing = await base44.asServiceRole.entities.Badge.filter({ user_email, badge_name });
  if (existing.length === 0) {
    await base44.asServiceRole.entities.Badge.create({
      user_email,
      badge_name,
      badge_icon,
      category,
      description,
      status: 'pending',
      earned_at: new Date().toISOString()
    });
  }
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const payload = await req.json().catch(() => ({}));
    const entityName = payload?.event?.entity_name;
    const entityId = payload?.event?.entity_id || payload?.data?.id;
    if (!entityName || !entityId) return Response.json({ success: true, skipped: 'missing_event_identity' });

    // Never trust caller-supplied automation data for privileged badge writes.
    if (entityName === 'MemberProfile') {
      const member = await base44.asServiceRole.entities.MemberProfile.get(entityId).catch(() => null);
      if (member?.status === 'approved') {
        await awardBadgeIfNotExists(base44, member.user_email, 'Welcome to the Movement', '⭐', 'program_completion', "You're officially part of the GAIN Power community.");
      }
    } else if (entityName === 'Connection') {
      const connection = await base44.asServiceRole.entities.Connection.get(entityId).catch(() => null);
      if (connection?.status === 'accepted') {
        await awardBadgeIfNotExists(base44, connection.requester_email, 'Connector', '🤝', 'community_contribution', 'You made your first connection on GAIN Power.');
        await awardBadgeIfNotExists(base44, connection.recipient_email, 'Connector', '🤝', 'community_contribution', 'You made your first connection on GAIN Power.');
      }
    } else if (entityName === 'Referral') {
      const referral = await base44.asServiceRole.entities.Referral.get(entityId).catch(() => null);
      if (referral?.status === 'approved') {
        await awardBadgeIfNotExists(base44, referral.referrer_email, 'Recruiter', '📢', 'community_contribution', 'You brought someone new into the movement.');
        const referrals = await base44.asServiceRole.entities.Referral.filter({ referrer_email: referral.referrer_email, status: 'approved' });
        if (referrals.length >= 5) {
          await awardBadgeIfNotExists(base44, referral.referrer_email, 'Movement Builder', '🏗️', 'leadership', "You've recruited 5 people into GAIN Power. The movement is stronger because of you.");
        }
      }
    } else if (entityName === 'EventRSVP') {
      const rsvp = await base44.asServiceRole.entities.EventRSVP.get(entityId).catch(() => null);
      if (rsvp) {
        await awardBadgeIfNotExists(base44, rsvp.user_email, 'Event Goer', '🎟️', 'program_completion', "You showed up. That's how movements are built.");
      }
    } else if (entityName === 'ThoughtLeadership') {
      const article = await base44.asServiceRole.entities.ThoughtLeadership.get(entityId).catch(() => null);
      if (article?.status === 'published') {
        await awardBadgeIfNotExists(base44, article.author_email, 'Thought Leader', '💡', 'skill_achievement', 'You shared your expertise with the GAIN Power community.');
      }
    } else if (entityName === 'SkillEndorsement') {
      const endorsement = await base44.asServiceRole.entities.SkillEndorsement.get(entityId).catch(() => null);
      if (endorsement?.recipient_email) {
        const endorsements = await base44.asServiceRole.entities.SkillEndorsement.filter({ recipient_email: endorsement.recipient_email });
        if (endorsements.length >= 3) {
          await awardBadgeIfNotExists(base44, endorsement.recipient_email, 'Skill Magnet', '🧲', 'skill_achievement', 'Your peers recognize your skills.');
        }
      }
    } else if (entityName === 'LearningEnrollment') {
      const enrollment = await base44.asServiceRole.entities.LearningEnrollment.get(entityId).catch(() => null);
      if (enrollment?.program_type === 'rootscamp') {
        await awardBadgeIfNotExists(base44, enrollment.user_email, 'RootsCamper', '🏕️', 'program_completion', "You're part of the RootsCamp community.");
      }
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});