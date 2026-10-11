import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// ── Legal-structure → subtype mapping (general rule) ──────────────────────────────────
// For non-special org types, proposed_subtype is derived from legacy_legal_structure.
// Mappable legal structures produce a subtype with status "confirmed".
// Unmappable (government_entity, unincorporated, other) → empty subtype, "needs_review".
const LEGAL_SUBTYPE = {
  "501c3": "501c3",
  "501c4": "501c4",
  "501c5": "501c5",
  "501c6": "501c6",
  "federal_superpac": "pac",
  "federal_pac": "pac",
  "hybrid_pac": "pac",
  "state_pac": "pac",
  "527": "527",
  "llc": "llc",
  "corporation": "corporation",
  "sole_proprietorship": "sole_proprietor",
  "for_profit": "for_profit",
  "fiscally_sponsored_project": "fiscally_sponsored",
  "association": "association",
  "other_nonprofit": "other"
};

const FOR_PROFIT_LEGAL = new Set(["for_profit", "llc", "corporation", "sole_proprietorship"]);
const C501 = new Set(["501c3", "501c4", "501c5", "501c6"]);

// ── Org-type-driven rules ─────────────────────────────────────────────────────────────
// Each entry: proposed_org_type, proposed_category_tags, explicit subtype (or null),
// subtype_status for the explicit subtype, needs_review.
const SPECIAL = {
  political_consulting:        { type: "company",   cats: ["consulting"] },
  tech_data_vendor:            { type: "company",   cats: ["technology"] },
  creative_media_vendor:       { type: "company",   cats: ["media"] },
  legal_compliance_accounting: { type: "company",   cats: ["legal_services"] },
  fundraising_vendor:          { type: "company",   cats: ["finance"] },
  field_organizing_vendor:     { type: "company",   cats: ["consulting"] },
  service_vendor:              { type: "company",   cats: ["product_service"] },
  other_business:              { type: "company",   cats: ["other"] },
  freelancer:                  { type: "company",   cats: [] },

  training_coaching:           { type: "training", cats: ["training_career"] },

  nonprofit_advocacy:          { type: "nonprofit", cats: [], needsReview: true },
  voter_education_registration:{ type: "nonprofit", cats: [], needsReview: true },
  coalition_table:             { type: "nonprofit", cats: [], needsReview: true },
  community_organization:      { type: "nonprofit", cats: [], needsReview: true },
  faith_organization:          { type: "nonprofit", cats: [], needsReview: true },
  ngo:                         { type: "nonprofit", cats: [], needsReview: true },
  professional_association:    { type: "nonprofit", cats: [], needsReview: true },

  party_committee:             { type: "political", cats: [], subtype: "party_committee", subtypeStatus: "confirmed" },
  pac_super_pac:               { type: "political", cats: [], subtype: "pac", subtypeStatus: "confirmed" },
  candidate_campaign:          { type: "political", cats: [], subtype: "candidate_committee", subtypeStatus: "confirmed" },
  ballot_measure:              { type: "political", cats: [], subtype: "ballot_measure_committee", subtypeStatus: "confirmed" },
  electoral_organization:      { type: "political", cats: [], subtype: "other", subtypeStatus: "guessed", needsReview: true },

  labor_union:                 { type: "nonprofit", cats: ["labor"], subtype: "501c5", subtypeStatus: "guessed" },
  foundation:                  { type: "nonprofit", cats: ["foundation", "funding"], subtype: "501c3", subtypeStatus: "guessed" },
  donor_network:               { type: "nonprofit", cats: ["funding"] },

  academic_institute:          { type: "academic", cats: [] },
  research_institute:          { type: "academic", cats: [], needsReview: true },

  news_outlet:                 { type: "media", cats: ["media"], needsReview: true },
  publisher:                   { type: "media", cats: ["media"], needsReview: true },
  independent_media:           { type: "media", cats: ["media"], needsReview: true },
  broadcaster:                 { type: "media", cats: ["media"], needsReview: true },
  creator_enterprise:          { type: "media", cats: ["media"], needsReview: true },

  government_office:           { type: "office", cats: [], needsReview: true },
  legislative_body:            { type: "office", cats: [], needsReview: true },
  government_agency:           { type: "office", cats: [], needsReview: true },
  court:                       { type: "office", cats: [], needsReview: true },
  election_authority:          { type: "office", cats: [], needsReview: true },

  government_caucus:           { type: "review", cats: [], needsReview: true },
  public_institution:          { type: "review", cats: [], needsReview: true },
  legislative_campaign_caucus: { type: "review", cats: [], needsReview: true },
  other:                       { type: "review", cats: [], needsReview: true }
};

function computeRow(org) {
  const legacyOrgType = org.org_type || null;
  const legacySector = org.sector || null;
  const legacyLegal = org.legal_structure || null;

  let proposedOrgType = null;
  let proposedCategoryTags = [];
  let proposedSubtype = "";
  let subtypeStatus = "needs_review";
  let needsReview = false;

  const rule = legacyOrgType ? SPECIAL[legacyOrgType] : null;

  if (rule) {
    // Org-type-driven base
    if (rule.type === "training") {
      proposedOrgType = legacyLegal && C501.has(legacyLegal) ? "nonprofit" : "company";
    } else if (rule.type === "media") {
      proposedOrgType = legacyLegal && FOR_PROFIT_LEGAL.has(legacyLegal) ? "company" : "nonprofit";
    } else {
      proposedOrgType = rule.type;
    }
    proposedCategoryTags = Array.isArray(rule.cats) ? rule.cats.slice() : [];
    needsReview = !!rule.needsReview;

    if (rule.subtype) {
      // Org-type-driven subtype override
      proposedSubtype = rule.subtype;
      subtypeStatus = rule.subtypeStatus || "confirmed";
    } else {
      // Fall back to legal-structure subtype rule
      deriveSubtypeFromLegal(legacyLegal, (s, st) => {
        proposedSubtype = s;
        subtypeStatus = st;
      });
    }
  } else {
    // Unknown / missing org_type → review
    proposedOrgType = "review";
    proposedCategoryTags = [];
    needsReview = true;
    deriveSubtypeFromLegal(legacyLegal, (s, st) => {
      proposedSubtype = s;
      subtypeStatus = st;
    });
  }

  return {
    id: org.id,
    org_name: org.org_name || null,
    legacy_org_type: legacyOrgType,
    legacy_sector: legacySector,
    legacy_legal_structure: legacyLegal,
    proposed_org_type: proposedOrgType,
    proposed_category_tags: proposedCategoryTags,
    proposed_subtype: proposedSubtype || "",
    subtype_status: subtypeStatus,
    needs_review: needsReview
  };
}

function deriveSubtypeFromLegal(legacyLegal, set) {
  if (!legacyLegal) {
    set("", "needs_review");
    return;
  }
  const sub = LEGAL_SUBTYPE[legacyLegal];
  if (sub) {
    set(sub, "confirmed");
  } else {
    set("", "needs_review");
  }
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") {
      return Response.json({ error: "Forbidden: admins only" }, { status: 403 });
    }

    // Optional sample cap for ad-hoc inspection (default: scan all).
    const body = await req.json().catch(() => ({}));
    const sampleLimit = Number.isFinite(body?.limit) && body.limit > 0 ? body.limit : null;

    const rows = [];
    let cursor = undefined;
    while (true) {
      const page = await base44.asServiceRole.entities.Organization.filter(
        {},
        { limit: 1000, cursor, fields: ["org_name", "org_type", "sector", "legal_structure"] }
      );
      const items = page.items || [];
      for (const org of items) {
        rows.push(computeRow(org));
        if (sampleLimit && rows.length >= sampleLimit) break;
      }
      if (sampleLimit && rows.length >= sampleLimit) break;
      if (!page.has_more) break;
      cursor = page.next_cursor;
    }

    const byType = {};
    let needsReviewCount = 0;
    for (const r of rows) {
      const t = r.proposed_org_type || "unknown";
      byType[t] = (byType[t] || 0) + 1;
      if (r.needs_review) needsReviewCount += 1;
    }

    return Response.json({
      total: rows.length,
      summary: {
        per_proposed_org_type: byType,
        needs_review_count: needsReviewCount
      },
      rows
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}