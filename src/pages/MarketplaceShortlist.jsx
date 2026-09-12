import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Bookmark, Building2, Monitor, Scale, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";

function ShortlistSection({ title, mode, ids, items, onRemove }) {
  if (!ids.length) return null;
  return (
    <section className="mt-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight">{title}</h2>
          <p className="text-sm text-black/45 mt-1">{ids.length} saved {ids.length === 1 ? "option" : "options"}</p>
        </div>
        {ids.length >= 2 && <Link to={`/marketplace/compare?mode=${mode}&ids=${ids.slice(0, 4).join(",")}`}><Button className="rounded-full bg-[#144fd9] text-white hover:bg-[#144fd9]/90"><Scale className="w-4 h-4 mr-1.5" />Compare first {Math.min(ids.length, 4)}</Button></Link>}
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {items.map((item) => {
          const isOrg = mode === "organization";
          const name = isOrg ? item.org_name : item.name;
          const image = item.logo;
          const detailUrl = isOrg ? `/org/${item.slug || item.id}` : `/TechnologyProductDetail?id=${item.id}`;
          return (
            <article key={item.id} className="rounded-2xl border border-[#ded8cf] bg-white p-5 flex flex-col">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-xl border bg-[#fcfbf8] overflow-hidden flex items-center justify-center shrink-0">{image ? <img src={image} alt="" className="w-full h-full object-cover" /> : isOrg ? <Building2 className="w-5 h-5 text-black/20" /> : <Monitor className="w-5 h-5 text-black/20" />}</div>
                <div className="min-w-0"><h3 className="font-semibold text-lg leading-snug">{name}</h3><p className="mt-1 text-sm text-black/45 line-clamp-2">{isOrg ? item.tagline : item.tagline || item.description}</p></div>
              </div>
              <div className="mt-5 pt-4 border-t border-black/[0.06] flex gap-2">
                <Link to={detailUrl} className="flex-1"><Button variant="outline" className="w-full rounded-full">View</Button></Link>
                <Button variant="outline" onClick={() => onRemove(mode, item.id)} className="rounded-full text-black/45"><Trash2 className="w-4 h-4" /></Button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default function MarketplaceShortlist() {
  const { data: shortlist = { organization_ids: [], technology_product_ids: [] }, refetch } = useQuery({
    queryKey: ["my-marketplace-shortlist-page"],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMyMarketplaceShortlist", {});
      return response?.data?.shortlist || { organization_ids: [], technology_product_ids: [] };
    },
  });

  const orgIds = shortlist.organization_ids || [];
  const techIds = shortlist.technology_product_ids || [];

  const { data: organizations = [] } = useQuery({
    queryKey: ["shortlist-orgs", orgIds.join("|")],
    queryFn: async () => {
      if (!orgIds.length) return [];
      const response = await base44.functions.invoke("getMarketplaceProvidersByIds", { mode: "organization", ids: orgIds });
      const map = new Map((response?.data?.providers || []).map((item) => [item.id, item]));
      return orgIds.map((id) => map.get(id)).filter(Boolean);
    },
    enabled: orgIds.length > 0,
  });

  const { data: products = [] } = useQuery({
    queryKey: ["shortlist-products", techIds.join("|")],
    queryFn: async () => {
      if (!techIds.length) return [];
      const response = await base44.functions.invoke("getMarketplaceProvidersByIds", { mode: "technology_product", ids: techIds });
      const map = new Map((response?.data?.providers || []).map((item) => [item.id, item]));
      return techIds.map((id) => map.get(id)).filter(Boolean);
    },
    enabled: techIds.length > 0,
  });

  const total = useMemo(() => orgIds.length + techIds.length, [orgIds.length, techIds.length]);

  const remove = async (mode, providerId) => {
    await base44.functions.invoke("toggleMarketplaceShortlist", { mode, provider_id: providerId });
    await refetch();
  };

  return (
    <div className="min-h-screen bg-[#f7f4ef]">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <Link to="/marketplace" className="inline-flex items-center gap-2 text-sm text-black/45 hover:text-black"><ArrowLeft className="w-4 h-4" /> Marketplace</Link>
        <div className="mt-5 rounded-[28px] bg-slate-950 text-white p-7 md:p-10">
          <div className="flex items-start gap-4"><div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center"><Bookmark className="w-5 h-5 text-[#bffa30]" /></div><div><p className="text-xs uppercase tracking-[0.16em] text-white/45 font-semibold">Saved for decision-making</p><h1 className="mt-2 text-3xl md:text-5xl font-black tracking-tight">My Marketplace Shortlist</h1><p className="mt-3 text-white/60 max-w-2xl">Save promising firms and products while you research. Compare the strongest options when you are ready.</p></div></div>
        </div>

        {total === 0 ? <div className="mt-8 rounded-2xl border border-[#ded8cf] bg-white py-16 px-6 text-center"><Bookmark className="w-9 h-9 text-black/15 mx-auto" /><h2 className="mt-4 text-xl font-semibold">Your shortlist is empty.</h2><p className="mt-2 text-sm text-black/45">Browse the marketplace and save providers or products you want to evaluate later.</p><Link to="/marketplace"><Button className="mt-5 rounded-full bg-black text-white">Browse Marketplace</Button></Link></div> : <>
          <ShortlistSection title="Consultants & Firms" mode="organization" ids={orgIds} items={organizations} onRemove={remove} />
          <ShortlistSection title="Technology & Tools" mode="technology_product" ids={techIds} items={products} onRemove={remove} />
        </>}
      </main>
    </div>
  );
}
