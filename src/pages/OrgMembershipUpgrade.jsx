import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ChevronLeft, Building2, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const TIERS = [
  { 
    id: "small", name: "Small", priceLabel: "$99/mo", annualLabel: "$990/yr", price: 990, seats: "Up to 3 admins",
    features: [
      "Everything in Free",
      "Full public profile",
      "Team page (up to 5 members)",
      "2 job posts/month",
      "1 Award nomination credit",
      "Receive RFP requests (Vendors)",
      "Donation button (Causes)"
    ] 
  },
  { 
    id: "medium", name: "Medium", priceLabel: "$249/mo", annualLabel: "$2,490/yr", price: 2490, seats: "Up to 10 admins",
    features: [
      "Everything in Small",
      "Featured directory placement",
      "5 job posts/month",
      "2 Award nomination credits",
      "50% off Award nominations",
      "Direct lead messaging",
      "Case studies & portfolio",
      "Client testimonials"
    ] 
  },
  { 
    id: "large", name: "Large", priceLabel: "$499/mo", annualLabel: "$4,990/yr", price: 4990, seats: "Up to 25 admins",
    features: [
      "Everything in Medium",
      "Premium featured placement",
      "Team page (unlimited members)",
      "12 job posts/month",
      "5 Award nomination credits",
      "1 VCF booth credit",
      "50% off Award nominations",
      "GAIN Spider access",
      "Dedicated account manager",
      "Priority phone support"
    ] 
  },
];

export default function OrgMembershipUpgrade() {
  const urlParams = new URLSearchParams(window.location.search);
  const orgId = urlParams.get("org_id");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) { base44.auth.redirectToLogin(); return; }
      setUser(await base44.auth.me());
    })();
  }, []);

  const { data: org, isLoading: orgLoading } = useQuery({
    queryKey: ["org", orgId],
    queryFn: async () => { const r = await base44.entities.Organization.filter({ id: orgId }); return r[0]; },
    enabled: !!orgId,
  });

  const { data: membership = [], isLoading: memLoading } = useQuery({
    queryKey: ["my-membership", orgId, user?.email],
    queryFn: () => base44.entities.OrgMembership.filter({ org_id: orgId, user_email: user.email }),
    enabled: !!orgId && !!user,
  });

  const isOrgAdmin = membership.some(m => m.org_role === 'owner' || m.org_role === 'admin');
  const isPlatformAdmin = user?.role === 'admin';
  const canEdit = isOrgAdmin || isPlatformAdmin;

  const handleManageBilling = async () => {
    setPortalLoading(true);
    try {
      const res = await base44.functions.invoke("createStripePortalSession", { orgId });
      if (res.data.url) {
        window.location.href = res.data.url;
      } else {
        toast.error(res.data.error || "Could not open billing portal.");
      }
    } catch (e) {
      toast.error("Failed to connect to billing portal.");
    }
    setPortalLoading(false);
  };

  const handleCheckout = async (tier) => {
    setLoading(true);
    try {
      const res = await base44.functions.invoke("stripeOrgCheckout", { orgId, tier, billing_cycle: billingCycle });
      if (res.data.url) {
        window.location.href = res.data.url;
      } else if (res.data.error) {
        toast.error(res.data.error);
      }
    } catch (e) {
      toast.error("Failed to start checkout session.");
    }
    setLoading(false);
  };

  if (orgLoading || memLoading || !user) {
    return <div className="flex justify-center py-20"><div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" /></div>;
  }

  if (!org || !canEdit) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <Building2 className="w-12 h-12 text-black/10 mx-auto mb-4" />
        <p className="font-bold text-lg mb-2">Access Denied</p>
        <p className="text-black/40 text-sm">You must be an organization administrator to manage its membership.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Link to={createPageUrl("OrgDashboard")} className="text-black/40 hover:text-black">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight">Upgrade Membership</h1>
          <p className="text-sm text-black/40 mt-0.5">{org.org_name}</p>
        </div>
      </div>

      <div className="text-center mb-10">
        <Star className="w-12 h-12 text-yellow-400 fill-yellow-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold">Choose your Premium Plan</h2>
        <p className="text-black/50 mt-2 max-w-lg mx-auto">
          Unlock premium features like the portfolio builder, testimonials, direct messaging, and advanced directory placements.
        </p>
        {org.membership_plan !== 'none' && (
          <div className="mt-4 flex flex-col items-center gap-3">
            <div className="inline-block bg-green-50 text-green-700 px-4 py-2 rounded-xl text-sm font-semibold">
              Current Plan: {org.membership_plan.toUpperCase()}
            </div>
            {org.stripe_customer_id && (
              <Button 
                variant="outline" 
                onClick={handleManageBilling}
                disabled={portalLoading}
                className="rounded-full border-black/20"
              >
                {portalLoading ? 'Loading...' : 'Manage Billing & Subscriptions'}
              </Button>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-center mb-8">
        <div className="inline-flex items-center bg-black/5 rounded-full p-1">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${billingCycle === 'monthly' ? 'bg-white text-black shadow-sm' : 'text-black/50'}`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle('annual')}
            className={`px-5 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-2 ${billingCycle === 'annual' ? 'bg-white text-black shadow-sm' : 'text-black/50'}`}
          >
            Annual
            <span className="text-[10px] font-bold bg-[#bffa30] text-black px-2 py-0.5 rounded-full uppercase">Save 17%</span>
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {TIERS.map(tier => (
          <div key={tier.id} className={`border rounded-2xl p-6 flex flex-col transition-colors bg-white ${tier.id === 'medium' ? 'border-black shadow-lg' : 'border-black/10 hover:border-black/30'}`}>
            {tier.id === 'medium' && (
              <div className="mb-2"><span className="text-[10px] font-semibold bg-[#bffa30] px-2 py-0.5 rounded-full uppercase tracking-wider">Most Popular</span></div>
            )}
            <h3 className="text-lg font-bold">{tier.name}</h3>
            <p className="text-xs text-black/50 mt-1">{tier.seats}</p>
            <div className="my-6">
              <span className="text-3xl font-black">{billingCycle === 'annual' ? tier.annualLabel : tier.priceLabel}</span>
              {billingCycle === 'annual' && <p className="text-xs text-green-600 font-semibold mt-1">Save 17% — 2 months free vs. monthly</p>}
            </div>
            <ul className="space-y-3 mb-8 flex-1">
              {tier.features.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" /> {f}
                </li>
              ))}
            </ul>
            <Button 
              onClick={() => handleCheckout(tier.id)} 
              disabled={loading || org.membership_plan === tier.id}
              className={`w-full rounded-full ${org.membership_plan === tier.id ? 'bg-black/10 text-black/40' : tier.id === 'medium' ? 'bg-black text-white hover:bg-black/80' : 'bg-white text-black border border-black/20 hover:bg-black/5'}`}
            >
              {org.membership_plan === tier.id ? "Current Plan" : "Select Plan"}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}