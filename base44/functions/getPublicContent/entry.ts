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
  'unionized_workforce','progressive_clients_only','is_verified','verification_status','listing_status','organization_status','status','featured','membership_plan',
  'availability_status','pricing_narrative','pricing_models','pricing_transparent','pricing_summary','open_to_selling_online','join_marketplace',
  'election_date','target_constituencies','endorses_candidates','donates_to_candidates','makes_independent_expenditures','electoral_focus',
  'election_cycles','geography_regions','org_values','training_focus','offers_fellowships','offers_grants','is_membership_org','accepts_volunteers',
  'languages_served','hiring_status','annual_report_url','marketplace_last_confirmed_at','marketplace_last_updated_at',
  'show_contact_email'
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

// Strip private/internal keys out of a caller-supplied filter, including nested
// $and / $or branches. Otherwise a filter on a stripped field (e.g.
// submitter_email) still works as an existence oracle on data the response
// deliberately hides.
function sanitizeFilter(entity, filter) {
  const blocked = new Set([...(PRIVATE_FIELDS[entity] || []), ...STRIP_ALWAYS]);
  // For organizations the public projection is an allowlist, so only fields that
  // are actually exposed may be filtered on (otherwise a private field such as
  // contact_email or ein works as an existence oracle).
  const allow = entity === "Organization" ? PUBLIC_ORG_FIELDS : null;
  const cleanValue = (value) => {
    if (Array.isArray(value)) return value.map(cleanValue);
    if (!value || typeof value !== "object") return value;
    const out = {};
    for (const [key, inner] of Object.entries(value)) {
      if (key.startsWith("$")) {
        out[key] = cleanValue(inner);
      } else if (allow ? allow.has(key) : !blocked.has(key)) {
        out[key] = cleanValue(inner);
      }
    }
    return out;
  };
  const source = filter && typeof filter === "object" ? filter : {};
  const clean = cleanValue(source);
  // Lifecycle fields are always forced by this function, never taken from the caller.
  delete clean.status;
  delete clean.listing_status;
  return clean;
}

// "Unlisted" organizations have a page that opens by direct link (for example the
// employer link on a job) but never appear in directory, search or marketplace lists.
// A single-record lookup is a filter that is exactly { id: "..." } or { slug: "..." }.
const ORG_PAGE_LISTING_STATUSES = ["public", "unlisted"];
function isSingleOrgLookup(filter) {
  if (!filter || typeof filter !== "object") return false;
  const keys = Object.keys(filter);
  return keys.length === 1 && (keys[0] === "id" || keys[0] === "slug") &&
    typeof filter[keys[0]] === "string" && filter[keys[0]].length > 0 && filter[keys[0]].length <= 200;
}

const RECORD_ID = /^[a-f0-9]{24}$/i;
function isRecordId(value: unknown): boolean {
  return typeof value === "string" && RECORD_ID.test(value);
}

// A caller-shaped query that names an id the database cannot parse finds nothing.
// It is a lookup miss, not a server fault, so it must never become a 500.
function isInvalidQuery(error: any): boolean {
  return /invalid query/i.test(String(error?.message || ""));
}

function emptyPublicList() {
  return Response.json({ results: [] }, { headers: PUBLIC_DATA_HEADERS });
}

async function queryPublic(svc: any, query: any, sort?: any, limit?: any, skip?: any) {
  try {
    return await svc.filter(query, sort, limit, skip);
  } catch (error) {
    if (isInvalidQuery(error)) return [];
    throw error;
  }
}

function sanitizeRecord(entity, record) {
  if (!record || typeof record !== "object") return record;
  if (entity === 'Organization') {
    const visible = Object.fromEntries(Object.entries(record).filter(([key]) => PUBLIC_ORG_FIELDS.has(key)));
    // The contact address is part of the public profile only when the organization
    // has chosen to publish it. contact_email stays out of the filter allowlist, so
    // it can never be used to probe for records.
    if (record.show_contact_email === true && record.contact_email) {
      visible.contact_email = record.contact_email;
    }
    return visible;
  }
  const clean = { ...record };
  // Where a mirrored job came from: its posting on the GAIN Career Center. Used as the
  // employer link when the employer isn't known (recruiter or confidential postings).
  if (entity === 'Job' && record.source === 'career_center' && /^\d{1,15}$/.test(String(record.external_id || ''))) {
    clean.source_url = `https://careercenter.gainpower.org/jobseeker/job/${record.external_id}/`;
  }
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
      // An identifier that is not a record id (a slug, a truncated link) cannot name
      // a record, so it is a not-found page rather than an error.
      if (!isRecordId(id)) return Response.json({ error: "Not found" }, { status: 404 });
      const record = await svc.get(id).catch((error) => {
        if (error?.status === 404 || isInvalidQuery(error)) return null;
        return Promise.reject(error);
      });
      // An organization's page is public only when its listing is public AND the
      // record is approved — the same rule the directory queries use below. An
      // unlisted, pending, denied, archived or removed organization is not
      // reachable by link. The public projection keeps contact and internal
      // fields out of the response.
      const isPublic = entity === "Organization"
        ? record && record.status === "approved" && ORG_PAGE_LISTING_STATUSES.includes(record.listing_status)
        : record && record[cfg.statusField] === cfg.publicValue;
      if (!isPublic) return Response.json({ error: "Not found" }, { status: 404 });
      return Response.json({ result: sanitizeRecord(entity, record) }, { headers: PUBLIC_DATA_HEADERS });
    }

    // list mode — force public visibility regardless of caller-supplied lifecycle
    // fields, and drop any filter key that names a private/internal field.
    const safeFilter = sanitizeFilter(entity, filter);

    // An id-shaped filter carrying a slug can never match a record, and the database
    // rejects the entire query because of it. Answer "nothing found" so the page
    // still loads; the caller's own slug lookup is what finds the record.
    if (typeof safeFilter.id === "string" && !isRecordId(safeFilter.id)) return emptyPublicList();
    if (safeFilter.id && typeof safeFilter.id === "object" && Array.isArray(safeFilter.id.$in)) {
      const usableIds = safeFilter.id.$in.filter(isRecordId);
      if (usableIds.length === 0) return emptyPublicList();
      safeFilter.id = { ...safeFilter.id, $in: usableIds };
    }

    if (entity === "Organization") {
      // Directory, search and marketplace listings show published organizations only.
      // A lookup of one organization by id or slug (its page) also opens unlisted ones.
      const singleLookup = isSingleOrgLookup(safeFilter);
      const results = await queryPublic(svc, {
        $and: [
          safeFilter,
          singleLookup ? { listing_status: { $in: ORG_PAGE_LISTING_STATUSES } } : { listing_status: "public" },
          { status: "approved" },
        ],
      }, sort, singleLookup ? 1 : safeLimit, singleLookup ? 0 : safeSkip);
      return Response.json({ results: results.map((r) => sanitizeRecord(entity, r)) }, { headers: PUBLIC_DATA_HEADERS });
    }

    safeFilter[cfg.statusField] = cfg.publicValue;
    const results = await queryPublic(svc, safeFilter, sort, safeLimit);
    return Response.json({ results: results.map((r) => sanitizeRecord(entity, r)) }, { headers: PUBLIC_DATA_HEADERS });
  } catch (error) {
    // Keep the reason in the function log so a failed directory load is diagnosable.
    console.error("getPublicContent failed:", error?.message || error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}