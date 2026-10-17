// Frontend mirror of base44/shared/membershipTiers.ts — keeps org pricing
// surfaces in sync with the backend single source of truth. Update both
// together when tiers change. Annual only.

export const ORG_TIERS = [
  { id: "essentials", name: "Essentials", annualPrice: "$495", annualCents: 49500, fairUse: 4,
    modules: ["job_posting", "ats"], seats: "1 Page administrator" },
  { id: "organization_member", name: "Organization Member", annualPrice: "$1,000", annualCents: 100000, fairUse: 8,
    modules: ["job_posting", "ats", "careers_page_sync"], seats: "Up to 3 Page administrators" },
  { id: "talent_partner", name: "Talent Partner", annualPrice: "$2,500", annualCents: 250000, fairUse: 20,
    modules: ["job_posting", "ats", "careers_page_sync", "distribution_boost"], seats: "Up to 10 Page administrators" },
  { id: "leadership_partner", name: "Leadership Partner", annualPrice: "$5,000", annualCents: 500000, fairUse: 40,
    modules: ["job_posting", "ats", "careers_page_sync", "distribution_boost", "placement_boost"], seats: "Up to 25 Page administrators" },
  { id: "leadership_circle", name: "Leadership Circle", annualPrice: "$10,000", annualCents: 1000000, fairUse: 75,
    modules: ["job_posting", "ats", "careers_page_sync", "distribution_boost", "placement_boost"], seats: "Expanded team access" },
  { id: "job_spiders", name: "Job Spiders", annualPrice: "$15,000", annualCents: 1500000, fairUse: null,
    modules: ["job_posting", "ats", "careers_page_sync", "distribution_boost", "placement_boost"], seats: "Unlimited team administrators" },
  { id: "infrastructure_partner", name: "Infrastructure Partner", annualPrice: "$25,000+", annualCents: 2500000, fairUse: null,
    modules: ["job_posting", "ats", "careers_page_sync", "distribution_boost", "placement_boost"], seats: "Institution-level", contact: true },
];

export const TIER_BY_ID = Object.fromEntries(ORG_TIERS.map((t) => [t.id, t]));
export const PAID_TIER_IDS = ORG_TIERS.map((t) => t.id);

// membership_plan values that count as a paid tier for featured-org selection
// (excludes none / small / medium / large).
export const PAID_TIER_FILTER = { $in: PAID_TIER_IDS };

export function tierName(id) {
  return TIER_BY_ID[id]?.name || (id ? id.replace(/_/g, " ") : "");
}

export function canPostJobs(org) {
  return Array.isArray(org?.modules) && org.modules.includes("job_posting");
}

export function fairUseNote(tier) {
  if (!tier) return null;
  if (tier.fairUse === null) return "Unlimited job posting — no fair-use cap.";
  return `Fair use: about ${tier.fairUse} posts per year; we'll reach out if you go well beyond — we never block a post.`;
}