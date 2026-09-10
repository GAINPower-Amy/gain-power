import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ChevronLeft, Building2, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const TIERS = [
  {
    id: "organization_member", name: "Organization Member", annualLabel: "$1,000/year", monthlyLabel: "$100/mo", seats: "Up to 3 Page administrators",
    features: ["6 standard job credits", "10% off additional jobs", "60-day Careers Page Sync (up to 5 active jobs)", "Enhanced organization Page", "Basic analytics and member recognition"]
  },
  {
    id: "talent_partner", name: "Talent Partner", annualLabel: "$2,500/year", monthlyLabel: "$250/mo", seats: "Up to 10 Page administrators",
    features: ["16 standard job credits", "15% off additional jobs", "90-day Careers Page Sync (up to 10 active jobs)", "Featured directory placement", "Recruiting, content, and event benefits"]
  },
  {
    id: "leadership_partner", name: "Leadership Partner", annualLabel: "$5,000/year", monthlyLabel: "$500/mo", seats: "Up to 25 Page administrators",
    features: ["35 standard job credits", "20% off additional jobs", "180-day Careers Page Sync (up to 25 active jobs)", "Résumé search and career-fair benefit", "Enhanced analytics and talent support"]
  },
  {
    id: "leadership_circle", name: "Leadership Circle", annualLabel: "$10,000/year", monthlyLabel: "$1,000/mo", seats: "Expanded team access",
    features: ["60 standard job credits with fair-use controls", "25% off additional jobs and upgrades", "Annual Careers Page Sync (up to 50 active jobs)", "Priority support and strategic consultation", "Major visibility, content, and event benefits"]
  },
  {
    id: "job_spiders", name: "Job Spiders", annualLabel: "$15,000/year", monthlyLabel: "$1,500/mo", seats: "Unlimited team administrators",
    features: ["Unlimited standard job postings (fair-use)", "30% off upgrades and boosts", "Annual Careers Page Sync (up to 100 active jobs)", "Dedicated account manager", "API access and bulk-posting tools"]
  }
];

const PLAN_LABELS = Object.fromEntries(TIERS.map(t => [t.id, t.name]));

export default function OrgMembershipUpgrade() {
  const [searchParams, setSearchParams] = useSearchParams();
  const orgId = searchParams.get("org_id");
  const [user, setUser] = useState(null);
  const [loadingTier, setLoadingTier] = useState("");
  const [portalLoading, setPortalLoading] = useState(false);
  const [billingCycle, setBillingCycle] = useState("annual");

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) { base44.auth.redirectToLogin(); return; }
      setUser(await base44.auth.me());
    })();
  }, []);

  // When no org_id is provided, fetch the user's organizations so they can pick one
  const { data: myOrgsData, isLoading: myOrgsLoading } = useQuery({
    queryKey: ["my-organizations-for-upgrade", user?.id],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMyOrganizations", {});
      return response?.data?.organizations || [];
    },
    enabled: !orgId && !!user
  });

  // Auto-select if the user manages exactly one organization
  useEffect(() => {
    if (!orgId && myOrgsData?.length === 1) {
      setSearchParams({ org_id: myOrgsData[0].organization.id }, { replace: true });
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

  const handleCheckout = async (tier) => {
    setLoadingTier(tier);
    try {
      const res = await base44.functions.invoke("stripeOrgCheckout", { orgId, tier, billing_cycle: billingCycle });
      if (res.data.url) window.location.href = res.data.url;
      else toast.error(res.data.error || "Could not start checkout.");
    } catch { toast.error("Failed to start checkout session."); }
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

  // No org_id provided — show a picker (or helpful message if they manage none)
  if (!orgId) {
    const myOrgs = myOrgsData || [];
    if (myOrgs.length === 0) return <div className="max-w-2xl mx-auto px-4 py-20 text-center"><Building2 className="w-12 h-12 text-black/10 mx-auto mb-4" /><p className="font-bold text-lg mb-2">No organization linked yet</p><p className="text-black/40 text-sm mb-6">You need to manage an organization before upgrading its membership.</p><Link to="/Apply?intent=org"><Button className="rounded-full">Create an Organization</Button></Link></div>;
    return <div className="max-w-2xl mx-auto px-4 py-20 text-center"><Building2 className="w-12 h-12 text-black/10 mx-auto mb-4" /><p className="font-bold text-lg mb-2">Select an organization</p><p className="text-black/40 text-sm mb-6">Choose which organization to upgrade.</p><div className="space-y-3 max-w-md mx-auto">{myOrgs.map(({ organization }) => <Link key={organization.id} to={`/OrgMembershipUpgrade?org_id=${organization.id}`}><div className="border border-black/10 rounded-2xl p-4 hover:border-black/30 transition-colors text-left flex items-center gap-3">{organization.logo && <img src={organization.logo} className="w-10 h-10 rounded-lg object-cover" alt="" />}<div><p className="font-semibold text-sm">{organization.org_name}</p><p className="text-xs text-black/40">{organization.org_type?.replaceAll("_", " ")}</p></div></div></Link>)}</div></div>;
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
        <p className="text-black/50 mt-2 max-w-2xl mx-auto">Every paid plan includes job credits, an automatic discount after credits are used, and a fixed-term Careers Page Sync benefit subject to approval and technical compatibility.</p>
        <div className="mt-5 inline-flex items-center gap-1 p-1 bg-black/5 rounded-full">
          <button onClick={() => setBillingCycle("annual")} className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors ${billingCycle === "annual" ? "bg-black text-white" : "text-black/60 hover:text-black"}`}>Annual <span className="text-[10px] opacity-70">save ~17%</span></button>
          <button onClick={() => setBillingCycle("monthly")} className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors ${billingCycle === "monthly" ? "bg-black text-white" : "text-black/60 hover:text-black"}`}>Monthly</button>
        </div>
        {org.membership_plan !== "none" && <div className="mt-4 flex flex-col items-center gap-3"><div className="bg-green-50 text-green-700 px-4 py-2 rounded-xl text-sm font-semibold">Current Plan: {PLAN_LABELS[org.membership_plan] || org.membership_plan.replaceAll("_", " ")}</div><Button variant="outline" onClick={handleManageBilling} disabled={portalLoading} className="rounded-full">{portalLoading ? "Loading..." : "Manage Billing"}</Button></div>}
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
        {TIERS.map(tier => <div key={tier.id} className={`border rounded-2xl p-6 flex flex-col bg-white ${tier.id === "talent_partner" ? "border-black shadow-lg" : "border-black/10"}`}>
          {tier.id === "talent_partner" && <div className="mb-2"><span className="text-[10px] font-semibold bg-[#bffa30] px-2 py-0.5 rounded-full uppercase">Most Popular</span></div>}
          <h3 className="text-lg font-bold">{tier.name}</h3><p className="text-xs text-black/50 mt-1">{tier.seats}</p>
          <div className="my-6"><span className="text-3xl font-black">{billingCycle === "monthly" ? tier.monthlyLabel : tier.annualLabel}</span></div>
          <ul className="space-y-3 mb-8 flex-1">{tier.features.map(f => <li key={f} className="flex items-start gap-2 text-sm"><Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />{f}</li>)}</ul>
          <Button onClick={() => handleCheckout(tier.id)} disabled={!!loadingTier || org.membership_plan === tier.id} className={`w-full rounded-full ${tier.id === "talent_partner" ? "bg-black text-white" : "bg-white text-black border border-black/20"}`}>{org.membership_plan === tier.id ? "Current Plan" : loadingTier === tier.id ? "Loading..." : billingCycle === "monthly" ? "Select Monthly Plan" : "Select Annual Plan"}</Button>
        </div>)}
      </div>
      <div className="mt-8 rounded-2xl bg-amber-50 border border-amber-200 p-6"><details><summary className="cursor-pointer font-bold text-sm text-amber-900">What does "fair-use controls" mean?</summary><p className="text-sm text-black/70 mt-3 leading-relaxed">Job credits and unlimited-posting tiers are generous allocations intended for legitimate hiring by your organization. Fair-use controls prevent abuse — such as mass-duplicate postings, low-quality or fraudulent listings, automated spam, or reselling credits to third parties. Posts that violate these standards may be removed; repeated violations may result in credit suspension or plan review.</p></details></div>
      <div className="mt-8 rounded-2xl bg-black text-white p-6 text-center"><h3 className="font-bold text-lg">Infrastructure Partner — $25,000+</h3><p className="text-white/70 text-sm mt-2">Custom credits, 30% additional-job discount, annual Careers Page Sync, multi-Page support, and institution-level partnership. Contact GAIN Power for a tailored agreement.</p></div>
      <p className="text-xs text-black/45 text-center mt-6">Job credits renew at the start of each billing term ({billingCycle === "monthly" ? "monthly" : "annual"}). Careers Page Sync requires an approved, technically compatible source and is subject to the active-job limit shown above.</p>
    </div>
  );
}