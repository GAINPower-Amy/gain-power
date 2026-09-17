import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { Check, Loader2, Building2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const PRODUCTS = [
  { title: "30-Day Job Posting", price: 150, stripe_id: "prod_UE3Zp9fABFCoPX", features: ["Standard 30-day listing", "Syndication to Google", "Member discounts apply automatically after credits"] },
  { title: "Featured Job (60 days)", price: 449, stripe_id: "prod_UE3Z0iALdza4XM", features: ["60-day featured listing", "Featured placement", "Newsletter and social promotion", "Member discounts apply automatically"] }
];

export default function JobProducts() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [orgId, setOrgId] = useState(() => searchParams.get("org_id") || "");
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState("");

  const { data: orgs = [] } = useQuery({
    queryKey: ["user-orgs"],
    queryFn: async () => {
      const me = await base44.auth.me(); setUser(me);
      const response = await base44.functions.invoke("getMyOrganizations", {});
      const managed = response?.data?.organizations || [];
      const rows = managed.map(item => item.organization).filter(org => org?.status === "approved");
      if (!rows.length) { setLoading(false); return []; }
      const requested = searchParams.get("org_id");
      if (rows.length) setOrgId(requested && rows.some(o => o.id === requested) ? requested : rows[0].id);
      setLoading(false); return rows;
    }
  });
  const selectedOrg = orgs.find(o => o.id === orgId);
  const discount = selectedOrg?.job_discount_pct || 0;

  const handleCheckout = async (productId) => {
    if (window.location.origin.includes("localhost")) return toast.error("Checkout only works on the published app");
    setCheckingOut(productId);
    try {
      const res = await base44.functions.invoke("stripeCheckout", { productId, orgId, billing_cycle: "one_time" });
      if (res.data?.url) window.location.href = res.data.url;
      else toast.error(res.data?.error || "Checkout failed");
    } catch (err) { toast.error(err.message); }
    setCheckingOut("");
  };

  if (loading) return <div className="max-w-5xl mx-auto px-4 py-16 text-center">Loading...</div>;
  if (!user) return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-black/50">Sign in to post jobs</div>;
  if (!orgs.length) return <div className="max-w-5xl mx-auto px-4 py-16 text-center"><div className="p-8 border border-black/10 rounded-2xl bg-white inline-block max-w-lg"><Building2 className="w-10 h-10 text-black/20 mx-auto mb-4" /><h2 className="text-xl font-bold mb-2">No Organization Found</h2><p className="text-black/60 mb-6">You need an approved organization Page before you can post a job.</p><Link to="/Apply?intent=org" className="inline-flex h-10 px-6 items-center rounded-full bg-black text-white text-sm">Create Organization Page</Link></div></div>;

  return <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
    <div className="mb-10"><h1 className="text-3xl font-bold mb-2">Post a Job</h1><p className="text-black/50">Use included membership credits first; member pricing applies automatically afterward.</p></div>
    <div className="mb-8 rounded-xl bg-[#bffa30]/20 border border-[#bffa30] p-4 text-sm">
      <strong>{selectedOrg?.org_name}</strong>: {selectedOrg?.job_post_credits || 0} job credit(s) remaining{discount ? ` · ${discount}% member discount after credits` : " · Public pricing applies"}.
    </div>
    <div className="mb-6"><label className="block text-sm font-medium mb-2">Select Organization</label><select value={orgId} onChange={e => setOrgId(e.target.value)} className="border rounded-lg px-3 py-2 w-full">{orgs.map(o => <option key={o.id} value={o.id}>{o.org_name}</option>)}</select></div>

    {(selectedOrg?.job_post_credits || 0) > 0 && (
      <div className="mb-6 rounded-2xl bg-green-50 border border-green-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-bold text-green-900">You have {selectedOrg.job_post_credits} job credit{selectedOrg.job_post_credits !== 1 ? "s" : ""} — write your posting now.</p>
          <p className="text-sm text-green-700 mt-1">Pick standard or featured in the posting wizard. No purchase needed.</p>
        </div>
        <Button onClick={() => navigate(`/OrgJobEdit?org_id=${orgId}`)} className="bg-green-600 hover:bg-green-700 text-white shrink-0 gap-2"><ArrowRight className="w-4 h-4" /> Write Job Posting</Button>
      </div>
    )}

    <div className="grid md:grid-cols-2 gap-6">{PRODUCTS.map(p => {
      const memberPrice = Math.round(p.price * (1 - discount / 100) * 100) / 100;
      return <div key={p.stripe_id} className="border rounded-2xl p-6 flex flex-col"><h3 className="text-lg font-semibold">{p.title}</h3><div className="my-4"><span className="text-3xl font-bold">${p.price}</span>{discount > 0 && <p className="text-sm text-green-700 mt-1">Member price after credits: ${memberPrice.toFixed(2)} ({discount}% off)</p>}</div><ul className="space-y-2 mb-6 flex-1">{p.features.map(f => <li key={f} className="flex gap-2 text-sm"><Check className="w-4 h-4 text-green-600 shrink-0" />{f}</li>)}</ul><Button onClick={() => handleCheckout(p.stripe_id)} disabled={!!checkingOut} className="w-full">{checkingOut === p.stripe_id && <Loader2 className="w-4 h-4 animate-spin mr-2" />}Buy {selectedOrg?.job_post_credits > 0 ? "More " : ""}Credits — ${p.price}</Button></div>;
    })}</div>
    <div className="mt-8 text-center"><Link to={`/OrgMembershipUpgrade?org_id=${orgId}`} className="text-sm font-semibold text-[#144fd9] hover:underline">Compare memberships with included jobs and Careers Page Sync</Link></div>
  </div>;
}