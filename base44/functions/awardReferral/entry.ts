import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
const POINTS_PER_REFERRAL = 10;

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const payload = await req.json();

    // Never trust the automation payload as the source of truth. Re-read the actual application.
    const applicationId = payload?.event?.entity_id || payload?.data?.id;
    if (!applicationId) return Response.json({ skipped: true, reason: "missing application id" });
    const application = await base44.asServiceRole.entities.AccessApplication.get(applicationId).catch(() => null);
    if (!application || application.status !== "approved") {
      return Response.json({ skipped: true, reason: "application not approved" });
    }

    const referralCode = application.referred_by;
    if (!referralCode) {
      return Response.json({ skipped: true, reason: "no referral code" });
    }

    // Find the referrer's profile by referral_code
    const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ referral_code: referralCode });
    if (!profiles.length) {
      return Response.json({ skipped: true, reason: "referrer not found" });
    }

    const referrer = profiles[0];

    // Check if we already awarded for this application
    const existing = await base44.asServiceRole.entities.Referral.filter({ application_id: application.id });
    if (existing.length) {
      return Response.json({ skipped: true, reason: "already awarded" });
    }

    // Create the referral record
    await base44.asServiceRole.entities.Referral.create({
      referrer_email: referrer.user_email,
      referred_email: application.email,
      referred_name: application.full_name,
      application_id: application.id,
      status: "approved",
      points_awarded: POINTS_PER_REFERRAL,
    });

    // Add points to referrer's profile
    const currentPoints = referrer.referral_points || 0;
    await base44.asServiceRole.entities.MemberProfile.update(referrer.id, {
      referral_points: currentPoints + POINTS_PER_REFERRAL,
    });

    return Response.json({ success: true, referrer: referrer.user_email, points: POINTS_PER_REFERRAL });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});