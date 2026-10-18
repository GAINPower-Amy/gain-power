// Single source of truth for organization membership tiers (annual only).
// Prices are in cents (USD). fair_use_posts: number | null (null = unlimited).
// modules: entitlements granted by the tier (a subset of Organization.modules).

export const TIER_OWNED_MODULES = [
  'job_posting',
  'ats',
  'careers_page_sync',
  'distribution_boost',
  'placement_boost',
] as const;

export interface MembershipTier {
  id: string;
  name: string;
  priceAnnualCents: number; // 0 for custom (no self-serve checkout)
  fair_use_posts: number | null; // null = unlimited
  modules: string[];
  custom?: boolean; // no self-serve checkout
}

export const MEMBERSHIP_TIERS: Record<string, MembershipTier> = {
  essentials: {
    id: 'essentials',
    name: 'Essentials',
    priceAnnualCents: 49500,
    fair_use_posts: 4,
    modules: ['job_posting', 'ats'],
  },
  organization_member: {
    id: 'organization_member',
    name: 'Organization Member',
    priceAnnualCents: 100000,
    fair_use_posts: 8,
    modules: ['job_posting', 'ats', 'careers_page_sync'],
  },
  talent_partner: {
    id: 'talent_partner',
    name: 'Talent Partner',
    priceAnnualCents: 250000,
    fair_use_posts: 20,
    modules: ['job_posting', 'ats', 'careers_page_sync', 'distribution_boost'],
  },
  leadership_partner: {
    id: 'leadership_partner',
    name: 'Leadership Partner',
    priceAnnualCents: 500000,
    fair_use_posts: 40,
    modules: ['job_posting', 'ats', 'careers_page_sync', 'distribution_boost', 'placement_boost'],
  },
  leadership_circle: {
    id: 'leadership_circle',
    name: 'Leadership Circle',
    priceAnnualCents: 1000000,
    fair_use_posts: 75,
    modules: ['job_posting', 'ats', 'careers_page_sync', 'distribution_boost', 'placement_boost'],
  },
  job_spiders: {
    id: 'job_spiders',
    name: 'Job Spiders',
    priceAnnualCents: 1500000,
    fair_use_posts: null,
    modules: ['job_posting', 'ats', 'careers_page_sync', 'distribution_boost', 'placement_boost'],
  },
  infrastructure_partner: {
    id: 'infrastructure_partner',
    name: 'Infrastructure Partner',
    priceAnnualCents: 0,
    fair_use_posts: null,
    modules: ['job_posting', 'ats', 'careers_page_sync', 'distribution_boost', 'placement_boost'],
    custom: true,
  },
};

// Tiers purchasable via self-serve Stripe checkout (annual only).
export const SELF_SERVE_TIER_IDS = Object.keys(MEMBERSHIP_TIERS).filter(
  (id) => !MEMBERSHIP_TIERS[id].custom
);

// Resolve a tier from a Stripe line-item unit_amount (price in cents).
// Only matches self-serve tiers — custom tiers (e.g. infrastructure_partner,
// priceAnnualCents 0) are identified solely via subscription metadata. The
// webhook uses this to keep the Organization membership record in sync with
// tier changes made through the Stripe Customer Portal or Dashboard, which
// update the price but not the app-set metadata.
export function tierFromUnitAmount(unitAmount: number | null | undefined): string | null {
  if (unitAmount == null) return null;
  for (const id of SELF_SERVE_TIER_IDS) {
    const t = MEMBERSHIP_TIERS[id];
    if (t && t.priceAnnualCents === unitAmount) return id;
  }
  return null;
}

// Recompute the modules array for an org moving to a tier.
// Preserves add-on modules (donate_button, lead_gen_funnel, a_la_carte) the org
// already had, removes tier-owned modules from the previous tier, then adds this
// tier's modules. job_posting and a_la_carte are mutually exclusive: if the new
// tier grants job_posting, any existing a_la_carte is dropped.
export function recomputeModules(
  existingModules: string[] | null | undefined,
  tierModules: string[]
): string[] {
  const existing = Array.isArray(existingModules) ? existingModules : [];
  const owned = new Set<string>(TIER_OWNED_MODULES);
  const preserved = existing.filter((m) => !owned.has(m));
  const grantsJobPosting = tierModules.includes('job_posting');
  const next: string[] = [];
  const seen = new Set<string>();
  for (const m of [...tierModules, ...preserved]) {
    if (seen.has(m)) continue;
    if (m === 'a_la_carte' && grantsJobPosting) continue; // mutually exclusive
    seen.add(m);
    next.push(m);
  }
  return next;
}

// Build the Organization patch written when a membership is granted/renewed/changed.
// Supplements the module entitlement with the non-module co-benefits (Careers Page
// Sync ingestion fields, awards credits) so existing systems keep working. Job
// post credits are NOT granted here — publishing is module-gated.
export function buildMembershipPatch(args: {
  existingModules: string[] | null | undefined;
  tier: string;
  membershipStartedAt: string;
  membershipExpiresAt: string;
  syncDays: number;
  activeLimit: number;
  nominations: number;
  booths: number;
  discount: number;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
}): Record<string, unknown> {
  const tierDef = MEMBERSHIP_TIERS[args.tier];
  const modules = recomputeModules(args.existingModules, tierDef ? tierDef.modules : []);
  const hasSync = tierDef ? tierDef.modules.includes('careers_page_sync') : false;
  const now = new Date();
  const patch: Record<string, unknown> = {
    membership_plan: args.tier,
    modules,
    membership_started_at: args.membershipStartedAt,
    membership_expires_at: args.membershipExpiresAt,
    nomination_credits: args.nominations,
    vcf_booth_credits: args.booths,
    nomination_discount_pct: args.discount,
    job_discount_pct: args.discount,
    spider_included: hasSync && args.syncDays > 0,
  };
  if (args.stripeCustomerId !== undefined) patch.stripe_customer_id = args.stripeCustomerId;
  if (args.stripeSubscriptionId !== undefined) patch.stripe_subscription_id = args.stripeSubscriptionId;
  if (hasSync && args.syncDays > 0) {
    patch.careers_sync_started_at = now.toISOString();
    patch.careers_sync_expires_at = new Date(now.getTime() + args.syncDays * 86400000).toISOString();
    patch.careers_sync_active_job_limit = args.activeLimit;
  } else {
    patch.careers_sync_started_at = null;
    patch.careers_sync_expires_at = null;
    patch.careers_sync_active_job_limit = 0;
  }
  return patch;
}