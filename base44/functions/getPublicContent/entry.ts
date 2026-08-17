import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

// Built-in / internal fields stripped from every public response
const STRIP_ALWAYS = new Set(["created_by", "created_by_id", "is_sample"]);

// Entity-specific sensitive fields (CRM / billing) stripped from public responses
const STRIP_BY_ENTITY = {
  Organization: new Set([
    "crm_status", "crm_account_owner", "lifetime_value", "total_spend",
    "stripe_customer_id", "stripe_subscription_id", "click_count",
    "boost_credits", "claimed_by_gain_id", "claimed_by_email", "contact_email",
    "engagement_score", "crm_tags"
  ])
};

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
  const strip = new Set([...STRIP_ALWAYS, ...(STRIP_BY_ENTITY[entity] || [])]);
  const clean = { ...record };
  for (const f of strip) {
    if (f in clean) delete clean[f];
  }
  return clean;
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const { entity, mode = "list", filter, sort, limit, id } = body;

    if (!entity || !PUBLIC_ENTITIES[entity]) {
      return Response.json({ error: "Unsupported entity" }, { status: 400 });
    }
    const cfg = PUBLIC_ENTITIES[entity];
    const svc = base44.asServiceRole.entities[entity];

    if (mode === "get") {
      if (!id) return Response.json({ error: "Missing id" }, { status: 400 });
      const record = await svc.get(id);
      const isPublic = entity === "Organization"
        ? record && record.status !== "archived" && record.listing_status !== "archived" && record.listing_status !== "removed" && (record.listing_status === "public" || record.status === "approved")
        : record && record[cfg.statusField] === cfg.publicValue;
      if (!isPublic) return Response.json({ error: "Not found" }, { status: 404 });
      return Response.json({ result: sanitizeRecord(entity, record) });
    }

    // list mode — force public visibility regardless of caller-supplied lifecycle fields.
    const safeFilter = { ...(filter || {}) };
    delete safeFilter.status;
    delete safeFilter.listing_status;

    if (entity === "Organization") {
      const [explicitPublic, legacyApproved] = await Promise.all([
        svc.filter({ ...safeFilter, listing_status: "public" }, sort, limit || 100),
        svc.filter({ ...safeFilter, status: "approved" }, sort, limit || 100),
      ]);
      const deduped = new Map();
      [...explicitPublic, ...legacyApproved]
        .filter((record) => record.status !== "archived" && record.listing_status !== "archived" && record.listing_status !== "removed")
        .forEach((record) => deduped.set(record.id, record));
      return Response.json({ results: Array.from(deduped.values()).slice(0, limit || 100).map((r) => sanitizeRecord(entity, r)) });
    }

    safeFilter[cfg.statusField] = cfg.publicValue;
    const results = await svc.filter(safeFilter, sort, limit || 100);
    return Response.json({ results: results.map((r) => sanitizeRecord(entity, r)) });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}