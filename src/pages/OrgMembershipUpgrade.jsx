import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ChevronLeft, Building2, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

// Annual only. Mirrors base44/shared/membershipTiers.ts — no job credits.
const TIERS = [
  {
    id: "essentials", name: "Essentials", annualLabel: "$495/year", seats: "1 Page administrator",
    features: ["Unlimited job posting (30-day listings, renew anytime)", "GAIN Talent ATS", "Enhanced Page and member analytics", "10% off nominations"],
    fairUse: "Fair use: about 4 posts per year; we never block a post."
  },
  {
    id: "organization_member", name: "Organization Member", annualLabel: "$1,000/year", seats: "Up to 3 Page administrators",
    features: ["Unlimited job posting (30-day listings, renew anytime)", "GAIN Talent ATS", "Careers Page Sync (up to 5 active jobs)", "1 award nomination · 10% off nominations", "Enhanced analytics and member recognition"],
    fairUse: "Fair use: about 8 posts per year; we never block a post."
  },
  {
    id: "talent_partner", name: "Talent Partner", annualLabel: "$2,500/year", seats: "Up to 10 Page administrators",
    features: ["Unlimited job posting (30-day listings, renew anytime)", "GAIN Talent ATS", "Careers Page Sync (up to 10 active jobs)", "Career Center distribution to Substack & socials", "2 nominations · 15% off boosts"],
    fairUse: "Fair use: about 20 posts per year; we never block a post."
  },
  {
    id: "leadership_partner", name: "Leadership Partner", annualLabel: "$5,000/year", seats: "Up to 25 Page administrators",
    features: ["Unlimited job posting (30-day listings, renew anytime)", "GAIN Talent ATS", "Careers Page Sync (up to 25 active jobs)", "Career Center distribution to Substack & socials", "Boosted placement on the job board", "5 nominations · 1 VCF booth · 20% off boosts"],
    fairUse: "Fair use: about 40 posts per year; we never block a post."
  },
  {
    id: "leadership_circle", name: "Leadership Circle", annualLabel: "$10,000/year", seats: "Expanded team access",
    features: ["Unlimited job posting (30-day listings, renew anytime)", "GAIN Talent ATS", "Careers Page Sync (up to 50 active jobs)", "Career Center distribution to Substack & socials", "Boosted placement on the job board", "8 nominations · 2 VCF booths · 25% off boosts"],
    fairUse: "Fair use: about 75 posts per year; we never block a post."
  },
  {
    id: "job_spiders", name: "Job Spiders", annualLabel: "$15,000/year", seats: "Unlimited team administrators",
    features: ["Unlimited job posting (30-day listings, renew anytime)", "GAIN Talent ATS", "Careers Page Sync (up to 100 active jobs)", "Career Center distribution to Substack & socials", "Boosted placement on the job board", "10 nominations · 2 VCF booths · 30% off boosts", "Dedicated account manager · API access"],
    fairUse: "Unlimited job posting — no fair-use cap."
  }
];

const PLAN_LABELS = Object.fromEntries(TIERS.map((t) => [t.id, t.name]));

const TIER_PRICE_CENTS = {
  essentials: 49500,
  organization_member: 100000,
  talent_partner: 250000,
  leadership_partner: 500000,
  leadership_circle: 1000000,
  job_spiders: 1500000
};

export default function OrgMembershipUpgrade() {
  const [searchParams, setSearchParams] = useSearchParams();
  const orgId = searchParams.get("org_id");
  const tierParam = searchParams.get("tier");
  const [user, setUser] = useState(null);
  const [loadingTier, setLoadingTier] = useState("");
  const [portalLoading, setPortalLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) { base44.auth.redirectToLogin(); return; }
      setUser(await base44.auth.me());
    })();
  }, []);

  const { data: myOrgsData, isLoading: myOrgsLoading } = useQuery({
    queryKey: ["my-organizations-for-upgrade", user?.id],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMyOrganizations", {});
      return response?.data?.organizations || [];
    },
    enabled: !orgId && !!user
  });

  useEffect(() => {
    if (!orgId && myOrgsData?.length === 1) {
      const params = { org_id: myOrgsData[0].organization.id };
      if (tierParam) params.tier = tierParam;
      setSearchParams(params, { replace: true });
    }
  }, [orgId, myOrgsData, setSearchParams]);

  const { data: org, isLoading: orgLoading } = useQuery({
    queryKey: ["org", orgId],
    queryFn: async () => { const r = await base44.entities.Organization.filter({ id: orgId }); return r[0]; },
    enabled: !!orgId
  });
  const { data: orgAccess, isLoading: memLoading } = useQuery({
    queryKey: ["org-billing-access", orgId, user?.id],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMyOrgAccess", { org_id: orgId });
      return response?.data?.access || null;
    },
    enabled: !!orgId && !!user
  });

  const canEdit = !!orgAccess?.can_bill;

  // Determine which tier buttons are locked for the current active plan.
  // 'current' = same plan; 'included' = lower tier already covered by a custom
  // or higher-priced active plan. Locked tiers are disabled and relabeled.
  const currentPlanId = org?.membership_plan && org.membership_plan !== "none" ? org.membership_plan : null;
  const isActive = currentPlanId && (!org?.membership_expires_at || new Date(org.membership_expires_at) > new Date());
  const isCustomCurrent = currentPlanId === "infrastructure_partner";
  const currentPriceCents = isCustomCurrent ? Infinity : (TIER_PRICE_CENTS[currentPlanId] || 0);
  const tierLock = (tier) => {
    if (!isActive) return null;
    if (currentPlanId === tier.id) return "current";
    if (isCustomCurrent || currentPriceCents > (TIER_PRICE_CENTS[tier.id] || 0)) return "included";
    return null;
  };

  useEffect(() => {
    if (orgId && tierParam) {
      const el = document.getElementById(`tier-${tierParam}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [orgId, tierParam, org]);

  const handleCheckout = async (tier) => {
    setLoadingTier(tier);
    try {
      const res = await base44.functions.invoke("stripeOrgCheckout", { orgId, tier, billing_cycle: "annual" });
      if (res.data.url) window.location.href = res.data.url;
      else toast.error(res.data.error || "Could not start checkout.");
    } catch (err) {
      const msg = err?.response?.data?.error || err?.message || "Failed to start checkout session.";
      toast.error(msg);
    }
    setLoadingTier("");
  };

  const handleManageBilling = async () => {
    setPortalLoading(true);
    try {
      const res = await base44.functions.invoke("createStripePortalSession", { orgId });
      if (res.data.url) window.location.href = res.data.url;
      else toast.error(res.data.error || "Could not open billing portal.");
    } catch { toast.error("Failed to connect to billing portal."); }
    setPortalLoading(false);
  };

  if (!user || (orgId && (orgLoading || memLoading)) || (!orgId && myOrgsLoading)) return <div className="flex justify-center py-20"><div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" /></div>;

  if (!orgId) {
    const myOrgs = myOrgsData || [];
    if (myOrgs.length === 0) return <div className="max-w-2xl mx-auto px-4 py-20 text-center"><Building2 className="w-12 h-12 text-black/10 mx-auto mb-4" /><p className="font-bold text-lg mb-2">No organization linked yet</p><p className="text-black/40 text-sm mb-6">You need to manage an organization before upgrading its membership.</p><Link to="/Apply?intent=org"><Button className="rounded-full">Create an Organization</Button></Link></div>;
    return <div className="max-w-2xl mx-auto px-4 py-20 text-center"><Building2 className="w-12 h-12 text-black/10 mx-auto mb-4" /><p className="font-bold text-lg mb-2">Select an organization</p><p className="text-black/40 text-sm mb-6">Choose which organization to upgrade.</p><div className="space-y-3 max-w-md mx-auto">{myOrgs.map(({ organization }) => <Link key={organization.id} to={tierParam ? `/OrgMembershipUpgrade?org_id=${organization.id}&tier=${tierParam}` : `/OrgMembershipUpgrade?org_id=${organization.id}`}><div className="border border-black/10 rounded-2xl p-4 hover:border-black/30 transition-colors text-left flex items-center gap-3">{organization.logo && <img src={organization.logo} className="w-10 h-10 rounded-lg object-cover" alt="" />}<div><p className="font-semibold text-sm">{organization.org_name}</p><p className="text-xs text-black/40">{organization.org_type?.replaceAll("_", " ")}</p></div></div></Link>)}</div></div>;
  }

  if (!org || !canEdit) return <div className="max-w-2xl mx-auto px-4 py-20 text-center"><Building2 className="w-12 h-12 text-black/10 mx-auto mb-4" /><p className="font-bold text-lg mb-2">Access Denied</p><p className="text-black/40 text-sm">You must be an organization administrator to manage its membership.</p></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Link to={createPageUrl("OrgDashboard")} className="text-black/40 hover:text-black"><ChevronLeft className="w-5 h-5" /></Link>
        <div><h1 className="text-2xl font-black uppercase tracking-tight">Organization Membership</h1><p className="text-sm text-black/40 mt-0.5">{org.org_name}</p></div>
      </div>
      <div className="text-center mb-10">
        <Star className="w-12 h-12 text-yellow-400 fill-yellow-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold">Recruit better. Participate year-round.</h2>
        <p className="text-black/50 mt-2 max-w-2xl mx-auto">Every paid plan includes unlimited 30-day job postings (renew anytime), GAIN Talent ATS, and tiered community benefits. Annual billing only.</p>
        {org.membership_plan !== "none" && <div className="mt-4 flex flex-col items-center gap-3"><div className="bg-green-50 text-green-700 px-4 py-2 rounded-xl text-sm font-semibold">Current Plan: {PLAN_LABELS[org.membership_plan] || org.membership_plan.replaceAll("_", " ")}</div><Button variant="outline" onClick={handleManageBilling} disabled={portalLoading} className="rounded-full bg-white text-black border border-black hover:bg-black/5">{portalLoading ? "Loading..." : "Manage Billing"}</Button></div>}
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {TIERS.map((tier) => <div id={`tier-${tier.id}`} key={tier.id} className={`border rounded-2xl p-6 flex flex-col bg-white ${tier.id === "talent_partner" ? "border-black shadow-lg" : "border-black/10"} ${tierParam === tier.id ? "ring-2 ring-black" : ""}`}>
          {tier.id === "talent_partner" && <div className="mb-2"><span className="text-[10px] font-semibold bg-[#bffa30] px-2 py-0.5 rounded-full uppercase">Most Popular</span></div>}
          <h3 className="text-lg font-bold">{tier.name}</h3><p className="text-xs text-black/50 mt-1">{tier.seats}</p>
          <div className="my-6"><span className="text-3xl font-black">{tier.annualLabel}</span></div>
          <ul className="space-y-3 mb-4 flex-1">{tier.features.map((f) => <li key={f} className="flex items-start gap-2 text-sm"><Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />{f}</li>)}</ul>
          <p className="text-[11px] text-black/45 mb-6">{tier.fairUse}</p>
          <Button onClick={() => handleCheckout(tier.id)} disabled={!!loadingTier || tierLock(tier) === "current" || tierLock(tier) === "included"} className={`w-full rounded-full ${tier.id === "talent_partner" ? "bg-black text-white" : "bg-white text-black border border-black/20"}`}>{tierLock(tier) === "current" ? "Current Plan" : tierLock(tier) === "included" ? "Included in your plan" : loadingTier === tier.id ? "Loading..." : "Select Annual Plan"}</Button>
        </div>)}
      </div>
      <div className="mt-8 rounded-2xl bg-black text-white p-6 text-center"><h3 className="font-bold text-lg">Infrastructure Partner — $25,000+/year</h3><p className="text-white/70 text-sm mt-2">Everything in Job Spiders, custom/high-volume partnership, multi-Page support, and institution-level strategy. <Link to="/Contact" className="underline">Contact GAIN Power</Link> for a tailored agreement.</p></div>
      <p className="text-xs text-black/45 text-center mt-6">Just need one post? <a href="https://careercenter.gainpower.org" target="_blank" rel="noopener noreferrer" className="text-[#144fd9] underline">Post à la carte for $149 on the Career Center</a>. Annual memberships include unlimited 30-day listings. Careers Page Sync requires an approved, technically compatible source and is subject to the active-job limit shown above.</p>
    </div>
  );
}