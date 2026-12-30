import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { listAllRecords } from '../../shared/listAll.ts';

const normalize = (value: unknown) => String(value || '').trim().toLowerCase();

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id || !user?.email) return Response.json({ error: 'Authentication required' }, { status: 401 });

    let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
    if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
    const identity = identities[0];
    if (!identity?.gain_id) return Response.json({ error: 'GAIN identity not initialized' }, { status: 409 });

    // Organization management is always attached to a real person. A login shell alone
    // is not enough: the person must finish the basic GAIN profile/onboarding first.
    const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ gain_id: identity.gain_id });
    const profile = profiles[0];
    if (!profile?.onboarding_complete) {
      return Response.json({
        error: 'Complete your personal GAIN profile before creating an organization.',
        code: 'PERSON_PROFILE_REQUIRED'
      }, { status: 409 });
    }

    const body = await req.json();
    const data = body?.organization || body || {};
    // The NDA and Code of Conduct checkboxes are required, not advisory: reject the
    // request outright rather than trusting the browser-side `required` attribute.
    if (data.agreed_to_nda !== true || data.agreed_to_code_of_conduct !== true) {
      return Response.json({
        error: 'You must agree to the Non-Disclosure Agreement and the Code of Conduct to create an organization.'
      }, { status: 400 });
    }
    if (!String(data.org_name || '').trim() || !String(data.org_type || '').trim()) {
      return Response.json({ error: 'Organization name and type are required' }, { status: 400 });
    }

    if (data.sector !== undefined && !['government','political','nonprofit','business','media'].includes(data.sector)) {
      return Response.json({ error: 'Invalid organization sector' }, { status: 400 });
    }

    const normalizeDomain = (url: unknown): string => {
      const raw = String(url || '').trim().toLowerCase();
      if (!raw) return '';
      try {
        const s = /^https?:\/\//.test(raw) || raw.startsWith('//') ? raw : 'https://' + raw;
        return new URL(s).hostname.replace(/^www\./, '');
      } catch {
        return raw.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
      }
    };

    let domain = '';
    if (data.website) {
      domain = normalizeDomain(data.website);
      if (domain) {
        const existing = await listAllRecords(base44.asServiceRole.entities.Organization);
        const dup = existing.find(o => normalizeDomain(o.website) === domain);
        if (dup) return Response.json({ error: 'An organization with this website domain already exists', existing_org_id: dup.id, existing_org_name: dup.org_name }, { status: 409 });
      }
    }

    // Service-role writes bypass entity RLS, so never spread caller-controlled data here.
    const ALLOWED_FIELDS = [
      'org_name','org_type','sector','legal_structure','founding_year','team_size','budget_scale','slug','logo','cover_image','share_image','culture_video_url','tagline','about','website','donate_url','scheduling_link','primary_location','staff_locations','remote_only','geography_scope','states_served','issue_focus','program_tactic_focus','contact_email','show_contact_email','social_linkedin','social_twitter','social_bluesky','social_instagram','social_youtube','social_other','categories','tags','values_pro_democracy','values_reproductive_freedom','values_union_friendly','values_climate_action','values_racial_justice','values_gender_equity','women_owned','black_owned','latino_owned','aapi_owned','indigenous_owned','lgbtq_owned','veteran_owned','disability_owned','immigrant_owned','worker_owned','majority_minority_owned','unionized_workforce','progressive_clients_only','availability_status','pricing_narrative','rate_sheet_url','pricing_models','pricing_transparent','pricing_summary','open_to_selling_online','join_marketplace','hidden_tabs','election_date','target_constituencies','endorses_candidates','donates_to_candidates','makes_independent_expenditures','electoral_focus','election_cycles','geography_regions','org_values','training_focus','offers_fellowships','offers_grants','is_membership_org','accepts_volunteers','languages_served','hiring_status','annual_report_url'
    ];
    const safe = Object.fromEntries(ALLOWED_FIELDS.filter((key) => Object.prototype.hasOwnProperty.call(data, key)).map((key) => [key, data[key]]));

    // These values become anchors on the org profile and in the admin panel, so a
    // scheme-bearing value must be http(s). Anything else (javascript:, data:) is
    // blanked. Scheme-less input like "myorg.com" is kept — it can't carry script.
    const DANGEROUS_SCHEME = /^\s*(?!https?:)[a-z][a-z0-9+.-]*:/i;
    for (const key of ['website','donate_url','scheduling_link','annual_report_url','rate_sheet_url','culture_video_url',
      'social_linkedin','social_twitter','social_bluesky','social_instagram','social_youtube','social_other']) {
      if (typeof safe[key] === 'string' && DANGEROUS_SCHEME.test(safe[key])) safe[key] = '';
    }
    safe.status = 'pending_approval';
    safe.listing_status = 'unlisted';
    safe.organization_status = 'unknown';
    safe.claim_status = 'unclaimed';
    safe.is_verified = false;
    safe.verification_status = 'unverified';
    safe.featured = false;
    safe.membership_plan = 'none';

    const org = await base44.asServiceRole.entities.Organization.create(safe);
    const membership = await base44.asServiceRole.entities.OrgMembership.create({
      org_id: org.id,
      gain_id: identity.gain_id,
      auth_user_ids: identity.auth_user_ids || [user.id],
      user_email: normalize(user.email),
      org_role: 'primary_admin',
      is_public_team_member: false,
    });

    return Response.json({ success: true, organization: org, membership }, { status: 201 });
  } catch (error) {
    console.error('createManagedOrganization error:', error);
    return Response.json({ error: error?.message || 'Unable to create organization' }, { status: 500 });
  }
});