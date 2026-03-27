import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

const POINTS_PER_REFERRAL = 10;

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json();

    // Called by entity automation when AccessApplication is updated to "approved"
    const application = payload.data;
    if (!application || application.status !== "approved") {
      return Response.json({ skipped: true });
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