import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ChevronLeft, Building2, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const TIERS = [
  { id: "small", name: "Premium Tier 1", price: 1000, description: "Small organization premium membership." },
  { id: "medium", name: "Premium Tier 2", price: 2500, description: "Medium organization premium membership." },
  { id: "large", name: "Premium Tier 3", price: 5000, description: "Large organization premium membership." },
];

export default function OrgMembershipUpgrade() {
  const urlParams = new URLSearchParams(window.location.search);
  const orgId = urlParams.get("org_id");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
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

  const handleCheckout = async (tier) => {
    setLoading(true);
    try {
      const res = await base44.functions.invoke("stripeOrgCheckout", { orgId, tier });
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
          <div className="mt-4 inline-block bg-green-50 text-green-700 px-4 py-2 rounded-xl text-sm font-semibold">
            Current Plan: {org.membership_plan.toUpperCase()}
          </div>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {TIERS.map(tier => (
          <div key={tier.id} className="border border-black/10 rounded-2xl p-6 flex flex-col hover:border-black/30 transition-colors bg-white">
            <h3 className="text-lg font-bold">{tier.name}</h3>
            <p className="text-xs text-black/50 mt-1 min-h-[32px]">{tier.description}</p>
            <div className="my-6">
              <span className="text-3xl font-black">${tier.price.toLocaleString()}</span>
              <span className="text-sm text-black/40 font-medium"> / year</span>
            </div>
            <ul className="space-y-3 mb-8 flex-1">
              <li className="flex items-start gap-2 text-sm"><Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" /> Premium Directory Placement</li>
              <li className="flex items-start gap-2 text-sm"><Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" /> Case Studies & Portfolio</li>
              <li className="flex items-start gap-2 text-sm"><Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" /> Client Testimonials</li>
              <li className="flex items-start gap-2 text-sm"><Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" /> Direct Lead Messaging</li>
            </ul>
            <Button 
              onClick={() => handleCheckout(tier.id)} 
              disabled={loading || org.membership_plan === tier.id}
              className={`w-full rounded-full ${org.membership_plan === tier.id ? 'bg-black/10 text-black/40' : 'bg-black text-white hover:bg-black/80'}`}
            >
              {org.membership_plan === tier.id ? "Current Plan" : "Select Plan"}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}