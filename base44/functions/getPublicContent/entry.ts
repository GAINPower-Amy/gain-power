import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { enforcePublicAccess, PUBLIC_DATA_HEADERS } from '../../shared/abuseGuard.ts';

// Built-in / internal fields stripped from every public response
const STRIP_ALWAYS = new Set(["created_by", "created_by_id", "is_sample"]);

// Service-role reads bypass field-level RLS, so contact details and internal
// bookkeeping fields are stripped explicitly per entity before anything goes out.
// No public page renders these, so removing them changes nothing a visitor can see.
const PRIVATE_FIELDS = {
  Job: [
    "contact_email", "contact_phone", "contact_extension", "contact_fax", "contact_person",
    "application_recipients", "internal_job_name", "external_id", "publish_credit_consumed_at",
  ],
  Resource: ["submitter_email"],
  Post: ["author_email", "author_headshot"],
  Testimonial: ["submitter_email"],
};

// Service-role reads bypass field RLS. For organizations, expose only an explicit
// public projection rather than trying to keep a growing blacklist of private fields.
const PUBLIC_ORG_FIELDS = new Set([
  'id','created_date','org_name','org_type','sector','legal_structure','founding_year','team_size','budget_scale','slug','logo','cover_image','share_image',
  'culture_video_url','tagline','about','website','donate_url','scheduling_link','primary_location','staff_locations','remote_only',
  'geography_scope','states_served','issue_focus','program_tactic_focus','social_linkedin','social_twitter','social_bluesky','social_instagram',
  'social_youtube','social_other','categories','tags','values_pro_democracy','values_reproductive_freedom','values_union_friendly',
  'values_climate_action','values_racial_justice','values_gender_equity','women_owned','black_owned','latino_owned','aapi_owned',
  'indigenous_owned','lgbtq_owned','veteran_owned','disability_owned','immigrant_owned','worker_owned','majority_minority_owned',
  'unionized_workforce','progressive_clients_only','is_verified','verification_status','listing_status','organization_status','status','featured',
  'availability_status','pricing_narrative','pricing_models','pricing_transparent','pricing_summary','open_to_selling_online','join_marketplace',
  'election_date','target_constituencies','endorses_candidates','donates_to_candidates','makes_independent_expenditures','electoral_focus',
  'election_cycles','geography_regions','org_values','training_focus','offers_fellowships','offers_grants','is_membership_org','accepts_volunteers',
  'languages_served','hiring_status','annual_report_url','marketplace_last_confirmed_at','marketplace_last_updated_at'
]);

// Whitelist of entities this public function may serve, with the public-status filter
// that is ALWAYS forced regardless of what the caller passes — this is the security boundary.
const PUBLIC_ENTITIES = {
  Job: { statusField: "status", publicValue: "published" },
  Organization: { statusField: "status", publicValue: "approved", supportsListingStatus: true },
  Event: { statusField: "status", publicValue: "published" },
  Post: { statusField: "status", publicValue: "published" },
  Testimonial: { statusField: "status", publicValue: "published" },
  Resource: { statusField: "status", publicValue: "published" }
};

function sanitizeRecord(entity, record) {
  if (!record || typeof record !== "object") return record;
  if (entity === 'Organization') {
    return Object.fromEntries(Object.entries(record).filter(([key]) => PUBLIC_ORG_FIELDS.has(key)));
  }
  const clean = { ...record };
  for (const f of STRIP_ALWAYS) {
    if (f in clean) delete clean[f];
  }
  for (const f of PRIVATE_FIELDS[entity] || []) {
    if (f in clean) delete clean[f];
  }
  return clean;
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);

    // Refuse automated collectors and cap how fast one IP can pull public records.
    const guard = await enforcePublicAccess(base44, {
      req, requestType: "public_data", maxRequests: 240, windowMs: 10 * 60 * 1000,
      restrictedMaxRequests: 15, allowSearchCrawlers: true,
    });
    if (!guard.allowed) {
      return Response.json({ error: "Too many requests" }, { status: guard.status, headers: PUBLIC_DATA_HEADERS });
    }

    const body = await req.json().catch(() => ({}));
    const { entity, mode = "list", filter, sort, limit, id } = body;
    const rawSkip = Number(body.skip);
    const safeSkip = Number.isFinite(rawSkip) ? Math.max(0, Math.min(Math.floor(rawSkip), 100000)) : 0;

    if (!entity || !PUBLIC_ENTITIES[entity]) {
      return Response.json({ error: "Unsupported entity" }, { status: 400 });
    }

    // Jobs need the full current board client-side so filtering and user-selected
    // sorting operate across all published listings. Keep other public entities
    // at the tighter 100-record cap.
    const maxListLimit = entity === "Job" ? 500 : 100;
    const safeLimit = Math.max(1, Math.min(Number(limit) || 100, maxListLimit));
    const cfg = PUBLIC_ENTITIES[entity];
    const svc = base44.asServiceRole.entities[entity];

    if (mode === "get") {
      if (!id) return Response.json({ error: "Missing id" }, { status: 400 });
      const record = await svc.get(id);
      const isPublic = entity === "Organization"
        ? record && record.status !== "archived" && record.listing_status !== "archived" && record.listing_status !== "removed" && (record.listing_status === "public" || record.status === "approved")
        : record && record[cfg.statusField] === cfg.publicValue;
      if (!isPublic) return Response.json({ error: "Not found" }, { status: 404 });
      return Response.json({ result: sanitizeRecord(entity, record) }, { headers: PUBLIC_DATA_HEADERS });
    }

    // list mode — force public visibility regardless of caller-supplied lifecycle fields.
    const safeFilter = { ...(filter || {}) };
    delete safeFilter.status;
    delete safeFilter.listing_status;

    if (entity === "Organization") {
      const results = await svc.filter({
        $and: [
          safeFilter,
          { $or: [{ listing_status: "public" }, { status: "approved" }] },
          { status: { $ne: "archived" } },
          { listing_status: { $nin: ["archived", "removed"] } },
        ],
      }, sort, safeLimit, safeSkip);
      return Response.json({ results: results.map((r) => sanitizeRecord(entity, r)) }, { headers: PUBLIC_DATA_HEADERS });
    }

    safeFilter[cfg.statusField] = cfg.publicValue;
    const results = await svc.filter(safeFilter, sort, safeLimit);
    return Response.json({ results: results.map((r) => sanitizeRecord(entity, r)) }, { headers: PUBLIC_DATA_HEADERS });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}