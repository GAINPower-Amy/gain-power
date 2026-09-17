import { createClientFromRequest } from 'npm:@base44/sdk@0.8.26';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
const BADGES = {
  WELCOME: { name: 'Welcome to the Movement', icon: '⭐', category: 'program_completion', desc: "You're officially part of the GAIN Power community." },
  PROFILE: { name: 'Profile Complete', icon: '✅', category: 'skill_achievement', desc: 'Your profile is fully set up and ready to be found.' },
  CONNECTOR: { name: 'Connector', icon: '🤝', category: 'community_contribution', desc: 'You made your first connection on GAIN Power.' },
  RECRUITER: { name: 'Recruiter', icon: '📣', category: 'community_contribution', desc: 'You brought someone new into the movement.' },
  MOVEMENT_BUILDER: { name: 'Movement Builder', icon: '🔥', category: 'leadership', desc: "You've recruited 5 people into GAIN Power. The movement is stronger because of you." },
  EVENT_GOER: { name: 'Event Goer', icon: '🎟️', category: 'program_completion', desc: "You showed up. That's how movements are built." },
  THOUGHT_LEADER: { name: 'Thought Leader', icon: '💡', category: 'skill_achievement', desc: 'You shared your expertise with the GAIN Power community.' },
  SKILL_MAGNET: { name: 'Skill Magnet', icon: '🧲', category: 'skill_achievement', desc: 'Your peers recognize your skills.' },
  ROOTSCAMPER: { name: 'RootsCamper', icon: '⛺', category: 'program_completion', desc: "You're part of the RootsCamp community." }
};

async function award(base44, userEmail, badgeKey) {
  if (!userEmail) return;
  const b = BADGES[badgeKey];
  const existing = await base44.asServiceRole.entities.Badge.filter({ user_email: userEmail, badge_name: b.name });
  if (existing.length) return;
  await base44.asServiceRole.entities.Badge.create({ user_email: userEmail, badge_name: b.name, badge_icon: b.icon, category: b.category, description: b.desc, status: 'pending', earned_at: new Date().toISOString() });
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const payload = await req.json().catch(() => ({}));
    const entityName = payload?.event?.entity_name;
    const entityId = payload?.event?.entity_id || payload?.data?.id;
    if (!entityName || !entityId) return Response.json({ success: true, skipped: 'missing_event_identity' });

    // The payload identifies the record only. All badge eligibility is derived from canonical data.
    if (entityName === 'MemberProfile') {
      const profile = await base44.asServiceRole.entities.MemberProfile.get(entityId).catch(() => null);
      if (!profile) return Response.json({ success: true, skipped: 'record_not_found' });
      if (profile.status === 'approved') await award(base44, profile.user_email, 'WELCOME');
      if (profile.headshot && profile.bio && profile.current_title && profile.current_employer && profile.linkedin_url && profile.skills?.length && profile.location) await award(base44, profile.user_email, 'PROFILE');
    } else if (entityName === 'Connection') {
      const connection = await base44.asServiceRole.entities.Connection.get(entityId).catch(() => null);
      if (connection?.status === 'accepted') {
        await award(base44, connection.requester_email, 'CONNECTOR');
        await award(base44, connection.recipient_email, 'CONNECTOR');
      }
    } else if (entityName === 'Referral') {
      const referral = await base44.asServiceRole.entities.Referral.get(entityId).catch(() => null);
      if (referral?.status === 'approved') {
        await award(base44, referral.referrer_email, 'RECRUITER');
        const refs = await base44.asServiceRole.entities.Referral.filter({ referrer_email: referral.referrer_email, status: 'approved' });
        if (refs.length >= 5) await award(base44, referral.referrer_email, 'MOVEMENT_BUILDER');
      }
    } else if (entityName === 'EventRSVP') {
      const rsvp = await base44.asServiceRole.entities.EventRSVP.get(entityId).catch(() => null);
      if (rsvp) await award(base44, rsvp.user_email, 'EVENT_GOER');
    } else if (entityName === 'ThoughtLeadership') {
      const article = await base44.asServiceRole.entities.ThoughtLeadership.get(entityId).catch(() => null);
      if (article?.status === 'published') await award(base44, article.author_email || article.user_email, 'THOUGHT_LEADER');
    } else if (entityName === 'SkillEndorsement') {
      const endorsement = await base44.asServiceRole.entities.SkillEndorsement.get(entityId).catch(() => null);
      const email = endorsement?.endorsed_user_email || endorsement?.recipient_email;
      if (email) {
        const ends = await base44.asServiceRole.entities.SkillEndorsement.filter({ endorsed_user_email: email });
        if (ends.length >= 3) await award(base44, email, 'SKILL_MAGNET');
      }
    } else if (entityName === 'LearningEnrollment') {
      const enrollment = await base44.asServiceRole.entities.LearningEnrollment.get(entityId).catch(() => null);
      if (enrollment?.program_type === 'rootscamp') await award(base44, enrollment.user_email, 'ROOTSCAMPER');
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error?.message || 'Unable to process badges' }, { status: 500 });
  }
});
