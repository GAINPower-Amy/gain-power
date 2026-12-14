import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { resolveOrgRole, canEditOrg } from '../../shared/orgAccess.ts';

// Fields an authorized organization manager may change about their own organization.
// Everything else — publication status, listing visibility, verification, claims,
// membership, credits, billing and CRM fields — stays admin-only and is never written here.
const EDITABLE = new Set([
  // identity and description
  'tagline', 'about', 'logo', 'cover_image', 'website', 'primary_location',
  'share_image', 'share_image_alt',
  'social_linkedin', 'social_twitter', 'social_instagram', 'social_youtube', 'social_bluesky', 'social_other',
  // classification
  'sector', 'org_type', 'subtype', 'legal_structure', 'election_date', 'founding_year',
  'extra_fields', 'categories', 'tags', 'target_constituencies', 'issue_focus', 'program_tactic_focus',
  // footprint and services
  'states_served', 'staff_locations', 'geography_scope', 'geography_regions', 'languages_served',
  'client_focus', 'org_values', 'pricing_models', 'pricing_narrative', 'pricing_summary', 'pricing_transparent',
  // operations
  'hiring_status', 'currently_seeking', 'seeking_last_confirmed', 'accepts_volunteers',
  'offers_fellowships', 'offers_grants', 'team_size', 'team_size_typical', 'availability_status',
  'remote_only', 'unionized_workforce', 'training_focus', 'progressive_clients_only',
  'budget_scale', 'community_size', 'impact_definition', 'fiscal_sponsor_name',
  'join_marketplace', 'open_to_selling_online',
  // media
  'portfolio_photos', 'portfolio_videos', 'press_mentions', 'culture_video_url',
  // links and contact
  'donate_url', 'scheduling_link', 'annual_report_url', 'rate_sheet_url',
  'contact_email', 'show_contact_email',
]);

// Never writable from a manager form, and worth telling the person about when they try.
const LOCKED = new Set([
  'org_name', 'status', 'listing_status', 'is_verified', 'verification_status',
  'featured', 'hidden_from_gainpower', 'claim_status',
]);

const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function cleanValue(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string') return value.slice(0, 20000);
  if (typeof value === 'boolean' || typeof value === 'number') return value;
  if (Array.isArray(value)) {
    return value.slice(0, 200).map((item) =>
      item && typeof item === 'object' ? JSON.parse(JSON.stringify(item)) : String(item).slice(0, 2000)
    );
  }
  if (typeof value === 'object') return JSON.parse(JSON.stringify(value));
  return undefined;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const orgId = String(body.org_id || '').trim();
    const fields = body.fields && typeof body.fields === 'object' && !Array.isArray(body.fields) ? body.fields : null;
    if (!orgId || !fields) return Response.json({ error: 'org_id and fields are required' }, { status: 400 });

    const org = await base44.asServiceRole.entities.Organization
      .get(orgId)
      .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!org) return Response.json({ error: 'Organization not found' }, { status: 404 });

    const role = await resolveOrgRole(base44, user, orgId);
    if (!canEditOrg(role)) {
      return Response.json({ error: 'You do not manage this organization' }, { status: 403 });
    }

    const patch = {};
    const locked = [];
    for (const [key, value] of Object.entries(fields)) {
      if (BLOCKED_KEYS.has(key)) continue;
      if (EDITABLE.has(key)) {
        const clean = cleanValue(value);
        if (clean !== undefined) patch[key] = clean;
        continue;
      }
      // A field outside the allowlist is simply not written. Name the sensitive ones
      // back to the caller so the screen can say why nothing changed.
      if (LOCKED.has(key) && JSON.stringify(org[key] ?? null) !== JSON.stringify(value ?? null)) {
        locked.push(key);
      }
    }

    const keys = Object.keys(patch);
    if (!keys.length) return Response.json({ success: true, saved: [], locked });

    await base44.asServiceRole.entities.Organization.update(orgId, patch);
    return Response.json({ success: true, saved: keys, locked });
  } catch (error) {
    console.error('saveOrganizationProfile error:', error?.message);
    return Response.json({ error: 'Unable to save this organization' }, { status: 500 });
  }
}