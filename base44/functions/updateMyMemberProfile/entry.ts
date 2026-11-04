import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { registerPrivateFile } from '../../shared/fileOwnership.ts';
import { sanitizeWebUrl } from '../../shared/security.ts';

// Free-text URL fields a member controls. All are rendered as links elsewhere.
const URL_FIELDS = [
  'linkedin_url','facebook_url','twitter_url','instagram_url','bluesky_url','tiktok_url','youtube_url',
  'medium_url','substack_url','website_url','calendar_link','video_pitch_url',
];

const ALLOWED_FIELDS = new Set([
  'full_name','pronouns','headshot','cover_image','bio','video_pitch_url','democracy_involvement','location','congressional_district',
  'current_title','current_employer','industry','linkedin_url','facebook_url','twitter_url','instagram_url','bluesky_url',
  'tiktok_url','youtube_url','medium_url','substack_url','website_url','website_links','skills','political_skills','expertise_tags','interest_tags',
  'experience_level','open_to_work','open_to_hiring','here_to','open_to_categories','open_to_training_description','calendar_link','gain_looking_for','gain_offering','gained_from_gain_power',
  'values_pro_democracy','values_reproductive_freedom','values_union_friendly','values_climate_action','values_racial_justice',
  'values_gender_equity','screening_how_you_work','screening_background','screening_how_heard','phone_number','sms_opt_in',
  'show_phone_to_connections','show_email_to_connections','resume_url','slug','career_goals','interests',
  'is_advisor','advisor_type','advisor_bio','advisor_expertise_areas','advisor_session_themes','advisor_offers_trainings','advisor_years_experience','advisor_monthly_session_cap'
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

    // Profile links are rendered as anchors on the public profile and in admin
    // panels, so each one is stored only when it is a real http(s) URL. A
    // javascript:/data: value is dropped instead of being saved for someone to click.
    for (const key of URL_FIELDS) {
      if (typeof patch[key] === 'string') {
        patch[key] = sanitizeWebUrl(patch[key], 1000);
      }
    }
    if (Array.isArray(patch.website_links)) {
      patch.website_links = (patch.website_links as any[])
        .map((link) => ({ ...link, url: sanitizeWebUrl(link?.url, 1000) }))
        .filter((link) => link.url)
        .slice(0, 20);
    }

    // Derive a first-last slug from the member's name. Used as the default when no
    // slug is set yet, so profiles never end up with an empty/email slug (PII leak).
    const nameToSlug = (fullName?: string): string => {
      if (!fullName) return '';
      const parts = String(fullName).trim().toLowerCase().split(/\s+/).filter(Boolean);
      if (parts.length === 0) return '';
      const strip = (s: string) => s.replace(/[^a-z0-9]/g, '');
      if (parts.length === 1) return strip(parts[0]);
      return [strip(parts[0]), strip(parts[parts.length - 1])].filter(Boolean).join('-');
    };

    // A cleared slug field should never wipe an existing slug (would re-expose the
    // member's email in the URL). Treat an empty string as "not provided".
    if (typeof patch.slug === 'string' && patch.slug.trim() === '') {
      delete patch.slug;
    }

    const userChoseSlug = typeof patch.slug === 'string' && (patch.slug as string).trim() !== '';
    const existingSlug = typeof profile.slug === 'string' ? profile.slug.trim() : '';

    if (userChoseSlug) {
      // User-supplied slug: normalize + enforce uniqueness (409 on conflict).
      const slug = patch.slug!.trim().toLowerCase();
      patch.slug = slug;
      if (slug !== existingSlug) {
        const existing = await base44.asServiceRole.entities.MemberProfile.filter({ slug });
        const conflict = (existing.items || existing || []).find((p: any) => p.id !== profile.id);
        if (conflict) {
          return Response.json({ error: 'That profile username is already taken. Please choose another.' }, { status: 409 });
        }
      }
    } else if (!existingSlug) {
      // No slug set yet: default to first-last name, auto-resolving collisions.
      const effectiveName = typeof patch.full_name === 'string' ? patch.full_name : profile.full_name;
      const base = nameToSlug(effectiveName);
      if (base) {
        let candidate = base;
        let attempt = 0;
        while (attempt <= 50) {
          const existing = await base44.asServiceRole.entities.MemberProfile.filter({ slug: candidate });
          const conflict = (existing.items || existing || []).find((p: any) => p.id !== profile.id);
          if (!conflict) break;
          attempt += 1;
          candidate = `${base}-${attempt}`;
        }
        if (attempt > 50) candidate = `${base}-${profile.id.slice(-6)}`;
        patch.slug = candidate;
      }
    }

    // When a member saves a private resume file, record them as its owner in the
    // PrivateFileOwner ledger. Later signed-URL minting (parseResume /
    // analyzeResumeFeedback) authorizes against this record rather than the
    // circular "does resume_url match" check, so a user can't point their own
    // resume_url at another member's private file and have it signed.
    if (typeof patch.resume_url === 'string' && patch.resume_url.includes('private/')) {
      try { await registerPrivateFile(base44, user, patch.resume_url); } catch (e) { console.error('registerPrivateFile error', e?.message || e); }
    }

    await base44.asServiceRole.entities.MemberProfile.update(profile.id, patch);
    return Response.json({ success: true, profile: { ...profile, ...patch } });
  } catch (error) {
    console.error('updateMyMemberProfile error:', error);
    return Response.json({ error: error?.message || 'Unable to update profile' }, { status: 500 });
  }
});