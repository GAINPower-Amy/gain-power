import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const PRODUCTS = [
  {
    title: "30-Day Job Posting",
    price: 149,
    duration: "30 days",
    stripe_id: "prod_UE3Zp9fABFCoPX",
    features: ["Standard job listing", "Syndicate job to Google", "Find candidates of all backgrounds"]
  },
  {
    title: "Job Flash Package",
    price: 199,
    duration: "30 days",
    stripe_id: "prod_UE3ZHo6Jc76rj0",
    features: ["Email to 22K+ professionals", "Standard listing", "High search ranking"]
  },
  {
    title: "Premium Job Flash Package",
    price: 349,
    duration: "30 days",
    stripe_id: "",
    features: ["Includes Job Flash", "Sticks high in search results", "Highlighted job post"]
  },
  {
    title: "Featured Job",
    price: 449,
    duration: "60 days",
    stripe_id: "prod_UE3Z0iALdza4XM",
    features: ["Featured placement", "Newsletter feature (31K+)", "Social promotion (50K+)", "Shared on Substack & Google Group"]
  },
  {
    title: "Ultimate Recruitment Package",
    price: 549,
    duration: "60 days",
    stripe_id: "",
    features: ["Premium Job Flash included", "TalentBoost upgrade", "Distributed to 1,000+ job boards"]
  }
];

export default function JobProducts() {
  const [user, setUser] = useState(null);
  const [orgId, setOrgId] = useState("");
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(null);

  const { data: orgs = [] } = useQuery({
    queryKey: ["user-orgs"],
    queryFn: async () => {
      const me = await base44.auth.me();
      setUser(me);
      const memberships = await base44.entities.OrgMembership.filter({ user_email: me.email });
      const orgIds = memberships.map(m => m.org_id);
      if (orgIds.length === 0) { setLoading(false); return []; }
      const orgs = await base44.entities.Organization.filter({ id: { $in: orgIds } });
      if (orgs.length > 0) setOrgId(orgs[0].id);
      setLoading(false);
      return orgs;
    }
  });

  const handleCheckout = async (stripeId) => {
    if (!window.location.origin.includes('localhost')) {
      setCheckingOut(stripeId);
      try {
        const res = await base44.functions.invoke('stripeCheckout', { productId: stripeId, orgId });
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
  if (orgs.length === 0) return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-black/50">No organizations found</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">Post a Job</h1>
        <p className="text-black/50">Choose a package and reach progressive professionals</p>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Select Organization</label>
        <select value={orgId} onChange={e => setOrgId(e.target.value)} className="border rounded-lg px-3 py-2 w-full">
          {orgs.map(org => <option key={org.id} value={org.id}>{org.org_name}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PRODUCTS.map(prod => (
          <div key={prod.stripe_id} className="border rounded-2xl p-6 hover:shadow-lg transition-shadow flex flex-col">
            <h3 className="text-lg font-semibold mb-1">{prod.title}</h3>
            <p className="text-sm text-black/50 mb-4">{prod.duration}</p>
            <div className="text-3xl font-bold mb-6">${prod.price}</div>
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
              Choose Plan
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}