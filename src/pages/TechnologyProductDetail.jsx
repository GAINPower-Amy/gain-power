import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, ExternalLink, Monitor } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const PRICING_LABELS = {
  flat_subscription: "Flat subscription",
  per_seat: "Per seat",
  tiered_plans: "Tiered plans",
  usage_based: "Usage based",
  one_time_license: "One-time license",
  custom_quote: "Custom quote",
};

const DEPLOYMENT_LABELS = { cloud: "Cloud", on_prem: "On-premise", hybrid: "Hybrid" };

export default function TechnologyProductDetail() {
  const id = new URLSearchParams(window.location.search).get("id");

  const { data: product, isLoading } = useQuery({
    queryKey: ["technology-product-detail", id],
    queryFn: async () => {
      const rows = await base44.entities.TechnologyProduct.filter({ id, status: "approved" }, null, 1);
      return rows[0] || null;
    },
    enabled: !!id,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["technology-product-detail-categories"],
    queryFn: () => base44.entities.ServiceCategory.filter({ status: "active" }, "sort_order", 500),
  });

  const categoryName = categories.find(c => c.slug === product?.category)?.name || product?.category?.replace(/[-_]/g, " ");

  if (isLoading) return <div className="max-w-5xl mx-auto px-4 py-16 text-center text-black/40">Loading product…</div>;
  if (!product) return <div className="max-w-3xl mx-auto px-4 py-16 text-center"><h1 className="text-2xl font-bold">Product not found.</h1><Link to="/democracydirectories/marketplace?mode=technology_product"><Button className="mt-5 rounded-full">Back to Marketplace</Button></Link></div>;

  return (
    <div className="min-h-screen bg-[#f7f4ef]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <Link to="/democracydirectories/marketplace?mode=technology_product" className="inline-flex items-center gap-2 text-sm text-black/50 hover:text-black"><ArrowLeft className="w-4 h-4"/> Back to Technology</Link>

        <div className="mt-6 bg-white rounded-3xl border border-[#ded8cf] overflow-hidden shadow-sm">
          <div className="h-44 bg-slate-900 relative overflow-hidden">
            {product.cover_image ? <img src={product.cover_image} alt="" className="w-full h-full object-cover opacity-70"/> : <div className="w-full h-full bg-gradient-to-br from-slate-900 to-[#144fd9]"/>}
          </div>
          <div className="p-6 md:p-10">
            <div className="flex flex-col md:flex-row md:items-start gap-6">
              <div className="w-24 h-24 rounded-2xl border bg-white overflow-hidden flex items-center justify-center shrink-0 -mt-16 shadow-md">
                {product.logo ? <img src={product.logo} alt={product.name} className="w-full h-full object-contain"/> : <Monitor className="w-9 h-9 text-black/20"/>}
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-3xl md:text-5xl font-black">{product.name}</h1>
                  {categoryName && <Badge variant="outline">{categoryName}</Badge>}
                </div>
                {product.vendor_name && <p className="text-sm text-black/45 mt-2">by {product.vendor_name}</p>}
                {product.tagline && <p className="text-lg text-black/60 mt-4 max-w-3xl">{product.tagline}</p>}
              </div>
              {product.website && <a href={product.website} target="_blank" rel="noopener noreferrer"><Button className="rounded-full bg-black text-white hover:bg-black/80">Visit website <ExternalLink className="w-4 h-4 ml-1.5"/></Button></a>}
            </div>

            <div className="grid lg:grid-cols-[1fr_320px] gap-8 mt-10">
              <div className="space-y-8">
                {product.description && <section><h2 className="text-xl font-bold mb-3">About</h2><p className="text-black/65 leading-relaxed whitespace-pre-wrap">{product.description}</p></section>}
                {Array.isArray(product.features) && product.features.length > 0 && <section><h2 className="text-xl font-bold mb-3">Key features</h2><div className="grid sm:grid-cols-2 gap-2">{product.features.map(feature => <div key={feature} className="flex gap-2 rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm"><Check className="w-4 h-4 mt-0.5 text-green-600 shrink-0"/>{feature}</div>)}</div></section>}
                {Array.isArray(product.integrations) && product.integrations.length > 0 && <section><h2 className="text-xl font-bold mb-3">Integrations</h2><div className="flex flex-wrap gap-2">{product.integrations.map(item => <Badge key={item} variant="secondary">{item}</Badge>)}</div></section>}
              </div>

              <aside className="space-y-4">
                <div className="rounded-2xl border border-[#ded8cf] bg-[#fbf8f3] p-5">
                  <h3 className="font-bold mb-4">Product details</h3>
                  <dl className="space-y-3 text-sm">
                    <div><dt className="text-black/40">Deployment</dt><dd className="font-medium">{DEPLOYMENT_LABELS[product.deployment_type] || "Not specified"}</dd></div>
                    <div><dt className="text-black/40">Pricing</dt><dd className="font-medium">{Array.isArray(product.pricing_models) && product.pricing_models.length ? product.pricing_models.map(p => PRICING_LABELS[p] || p).join(" · ") : "Not specified"}</dd></div>
                    <div><dt className="text-black/40">Pricing summary</dt><dd className="font-medium">{product.pricing_summary || "Not specified"}</dd></div>
                    <div><dt className="text-black/40">Annual contract</dt><dd className="font-medium">{product.requires_annual_contract ? "Required" : "Not indicated as required"}</dd></div>
                    <div><dt className="text-black/40">Minimum commitment</dt><dd className="font-medium">{product.minimum_commitment || "Not specified"}</dd></div>
                    <div><dt className="text-black/40">Free trial</dt><dd className="font-medium">{product.free_trial_available ? "Available" : "Not listed"}</dd></div>
                    <div><dt className="text-black/40">Demo</dt><dd className="font-medium">{product.demo_available ? "Available" : "Not listed"}</dd></div>
                  </dl>
                </div>
                <Link to={`/democracydirectories/marketplace?mode=technology_product&category=${encodeURIComponent(product.category || "")}`}><Button variant="outline" className="w-full rounded-full">See comparable products</Button></Link>
              </aside>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}