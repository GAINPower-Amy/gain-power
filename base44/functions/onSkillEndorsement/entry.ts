import { createClientFromRequest } from "npm:@base44/sdk@0.8.25";

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const payload = await req.json();
    const endorsementId = payload?.event?.entity_id || payload?.data?.id;
    if (!endorsementId) return Response.json({ success: true, skipped: 'missing_endorsement_id' });

    const data = await base44.asServiceRole.entities.SkillEndorsement.get(endorsementId).catch(() => null);
    if (!data?.endorsed_user_email || !data?.skill || data.automation_notified_at) {
      return Response.json({ success: true, skipped: 'endorsement_not_found_or_already_processed' });
    }

    // Create Notification from canonical stored data only.
    await base44.asServiceRole.entities.Notification.create({
      user_email: data.endorsed_user_email,
      type: "other",
      title: "New Skill Endorsement",
      message: `${data.endorser_name || data.endorser_email || 'A member'} endorsed your skill in ${data.skill}`,
      link: `/member/${data.endorsed_user_email}`,
    });

    // Check for Skill Magnet badge
    const endorsements = await base44.asServiceRole.entities.SkillEndorsement.filter({
      endorsed_user_email: data.endorsed_user_email,
    });

    if (endorsements.length >= 3) {
      const badges = await base44.asServiceRole.entities.Badge.filter({
        user_email: data.endorsed_user_email,
        badge_name: "Skill Magnet",
      });

      if (badges.length === 0) {
        await base44.asServiceRole.entities.Badge.create({
          user_email: data.endorsed_user_email,
          badge_name: "Skill Magnet",
          badge_icon: "🧲",
          category: "skill_achievement",
          description: "Your peers recognize your skills.",
          earned_at: new Date().toISOString(),
        });

        await base44.asServiceRole.entities.Notification.create({
          user_email: data.endorsed_user_email,
          type: "other",
          title: "You earned a new badge!",
          message: `You earned the 'Skill Magnet' badge. Your peers recognize your skills.`,
          link: `/member/${data.endorsed_user_email}`,
        });
      }
    }

    await base44.asServiceRole.entities.SkillEndorsement.update(data.id, {
      automation_notified_at: new Date().toISOString()
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});