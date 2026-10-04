import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const ALLOWED_FIELDS = new Set([
  'full_name','pronouns','headshot','bio','video_pitch_url','democracy_involvement','location','congressional_district',
  'current_title','current_employer','industry','linkedin_url','facebook_url','twitter_url','instagram_url','bluesky_url',
  'tiktok_url','youtube_url','medium_url','substack_url','website_url','website_links','skills','political_skills','expertise_tags','interest_tags',
  'experience_level','open_to_work','open_to_hiring','here_to','open_to_categories','open_to_training_description','calendar_link','gain_looking_for','gain_offering','gained_from_gain_power',
  'values_pro_democracy','values_reproductive_freedom','values_union_friendly','values_climate_action','values_racial_justice',
  'values_gender_equity','screening_how_you_work','screening_background','screening_how_heard','phone_number','sms_opt_in',
  'show_phone_to_connections','show_email_to_connections','resume_url','slug','career_goals','interests'
]);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Authentication required' }, { status: 401 });

    let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
    if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
    const identity = identities[0];
    if (!identity?.gain_id) return Response.json({ error: 'GAIN identity not initialized' }, { status: 409 });

    const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ gain_id: identity.gain_id });
    const profile = profiles[0];
    if (!profile) return Response.json({ error: 'Member profile not found' }, { status: 404 });

    const input = await req.json();
    const patch: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input || {})) {
      if (ALLOWED_FIELDS.has(key)) patch[key] = value;
    }

    // Identity/security/membership fields are intentionally not user-writable here.
    // Additional emails must go through the verification flow, never a free-text profile field.

    // Enforce profile slug uniqueness across ALL member profiles (service-role, bypasses RLS).
    if (typeof patch.slug === 'string' && patch.slug.trim() !== '') {
      const slug = patch.slug.trim().toLowerCase();
      patch.slug = slug;
      const existing = await base44.asServiceRole.entities.MemberProfile.filter({ slug });
      const conflict = (existing.items || existing || []).find((p: any) => p.id !== profile.id);
      if (conflict) {
        return Response.json({ error: 'That profile username is already taken. Please choose another.' }, { status: 409 });
      }
    }

    await base44.asServiceRole.entities.MemberProfile.update(profile.id, patch);
    return Response.json({ success: true, profile: { ...profile, ...patch } });
  } catch (error) {
    console.error('updateMyMemberProfile error:', error);
    return Response.json({ error: error?.message || 'Unable to update profile' }, { status: 500 });
  }
});