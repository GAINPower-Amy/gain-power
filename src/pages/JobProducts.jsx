import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link, useSearchParams } from "react-router-dom";
import { Check, Loader2, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const PRODUCTS = [
  {
    title: "30-Day Job Posting",
    oneTimePrice: 149,
    annualPrice: 1490,
    duration: "30 days",
    stripe_id: "prod_UE3Zp9fABFCoPX",
    features: ["Standard job listing", "Syndicate job to Google", "Find candidates of all backgrounds"]
  },
  {
    title: "Featured Job",
    oneTimePrice: 449,
    annualPrice: 4490,
    duration: "60 days",
    stripe_id: "prod_UE3Z0iALdza4XM",
    features: ["Featured placement", "Newsletter feature (31K+)", "Social promotion (50K+)", "Shared on Substack & Google Group"]
  }
];

export default function JobProducts() {
  const [searchParams] = useSearchParams();
  const [user, setUser] = useState(null);
  const [orgId, setOrgId] = useState(() => searchParams.get("org_id") || "");
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(null);
  const [billingCycle, setBillingCycle] = useState('one_time');

  const { data: orgs = [] } = useQuery({
    queryKey: ["user-orgs"],
    queryFn: async () => {
      const me = await base44.auth.me();
      setUser(me);
      const memberships = await base44.entities.OrgMembership.filter({ user_email: me.email });
      const orgIds = memberships.map(m => m.org_id);
      if (orgIds.length === 0) { setLoading(false); return []; }
      const orgs = await base44.entities.Organization.filter({ id: { $in: orgIds }, status: "approved" });
      if (orgs.length > 0) {
        const requested = searchParams.get("org_id");
        setOrgId(requested && orgs.some(o => o.id === requested) ? requested : orgs[0].id);
      }
      setLoading(false);
      return orgs;
    }
  });

  const handleCheckout = async (stripeId) => {
    if (!window.location.origin.includes('localhost')) {
      setCheckingOut(stripeId);
      try {
        const res = await base44.functions.invoke('stripeCheckout', {
          productId: stripeId,
          orgId,
          billing_cycle: billingCycle
        });
        if (res.data?.url) {
          window.location.href = res.data.url;
        } else {
          toast.error('Checkout failed');
        }
      } catch (err) {
        toast.error(err.message);
      } finally {
        setCheckingOut(null);
      }
    } else {
      toast.error('Checkout only works on published app');
    }
  };

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-16 text-center">Loading...</div>;
  if (!user) return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-black/50">Sign in to post jobs</div>;
  if (orgs.length === 0) return (
    <div className="max-w-5xl mx-auto px-4 py-16 text-center">
      <div className="p-8 border border-black/10 rounded-2xl bg-white shadow-sm inline-block max-w-lg">
        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Building2 className="w-6 h-6 text-gray-500" />
        </div>
        <h2 className="text-xl font-bold mb-2">No Organization Found</h2>
        <p className="text-black/60 mb-6">
          You need an approved organization profile before you can post a job.
        </p>
        <Link to="/Apply?intent=org" className="inline-flex items-center justify-center h-10 px-6 rounded-full bg-black text-white text-sm font-medium hover:bg-black/80 transition-colors">
          Create Organization Profile
        </Link>
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">Post a Job</h1>
        <p className="text-black/50">Choose a package and reach progressive professionals</p>
      </div>

      <div className="bg-[#bffa30]/20 border border-[#bffa30]/50 rounded-xl p-4 mb-8 flex items-center justify-center text-center">
        <p className="text-sm font-semibold text-black">
          🎉 <span className="font-bold">Post 2, Get 1 Free</span> — buy two 30-Day Job Postings and your third is on us!
        </p>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Select Organization</label>
        <select value={orgId} onChange={e => setOrgId(e.target.value)} className="border rounded-lg px-3 py-2 w-full">
          {orgs.map(org => <option key={org.id} value={org.id}>{org.org_name}</option>)}
        </select>
      </div>

      {/* Billing cycle toggle */}
      <div className="flex justify-center mb-8">
        <div className="inline-flex items-center bg-black/5 rounded-full p-1">
          <button
            onClick={() => setBillingCycle('one_time')}
            className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${billingCycle === 'one_time' ? 'bg-white text-black shadow-sm' : 'text-black/50'}`}
          >
            Pay Per Post
          </button>
          <button
            onClick={() => setBillingCycle('annual')}
            className={`px-5 py-2 rounded-full text-sm font-bold transition-all flex items-center gap-2 ${billingCycle === 'annual' ? 'bg-white text-black shadow-sm' : 'text-black/50'}`}
          >
            Annual Subscription
            <span className="text-[10px] font-bold bg-[#bffa30] text-black px-2 py-0.5 rounded-full uppercase">Save 17%</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PRODUCTS.map(prod => {
          const isAnnual = billingCycle === 'annual';
          const price = isAnnual ? prod.annualPrice : prod.oneTimePrice;
          const monthlyEquivalent = isAnnual ? Math.round(prod.annualPrice / 12) : null;
          const savings = prod.oneTimePrice * 12 - prod.annualPrice;

          return (
            <div key={prod.stripe_id} className="border rounded-2xl p-6 hover:shadow-lg transition-shadow flex flex-col">
              <h3 className="text-lg font-semibold mb-1">{prod.title}</h3>
              <p className="text-sm text-black/50 mb-4">{isAnnual ? "Recurring annual subscription" : prod.duration}</p>
              <div className="mb-2">
                <span className="text-3xl font-bold">${price.toLocaleString()}</span>
                {isAnnual && <span className="text-sm text-black/50 ml-1">/yr</span>}
              </div>
              {isAnnual ? (
                <div className="mb-6">
                  <p className="text-xs text-green-600 font-semibold">Save ${savings.toLocaleString()} per year (17% off)</p>
                  <p className="text-xs text-black/40 mt-0.5">≈ ${monthlyEquivalent}/mo billed annually</p>
                </div>
              ) : (
                <p className="text-xs text-black/40 mb-6">One-time payment</p>
              )}
              <ul className="space-y-2 mb-6 flex-1">
                {prod.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Button
                onClick={() => handleCheckout(prod.stripe_id)}
                disabled={checkingOut === prod.stripe_id}
                className="w-full gap-2"
              >
                {checkingOut === prod.stripe_id && <Loader2 className="w-4 h-4 animate-spin" />}
                {isAnnual ? "Subscribe Annually" : "Choose Plan"}
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}