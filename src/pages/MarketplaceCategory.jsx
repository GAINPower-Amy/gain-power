import React, { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { getDecisionCriteria } from "@/lib/marketplaceDecisionFramework";
import { Search, ArrowLeft, ArrowRight, Building2, UserRound, Monitor, HeartHandshake, Layers3, Sparkles } from "lucide-react";

const PROVIDER_TYPES = [
  { mode: "organization", label: "Consultants & Firms", icon: Building2 },
  { mode: "individual", label: "Independent Consultants", icon: UserRound },
  { mode: "technology_product", label: "Technology & Tools", icon: Monitor },
];

export default function MarketplaceCategory() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ["marketplace-category-taxonomy"],
    queryFn: () => base44.entities.ServiceCategory.filter({ status: "active" }, "sort_order", 500),
  });

  const { data: services = [] } = useQuery({
    queryKey: ["marketplace-category-services", slug],
    queryFn: () => base44.entities.ProviderService.filter({ status: "active" }, "-featured", 5000),
  });

  const category = useMemo(() => categories.find((item) => item.slug === slug && (item.level === "marketplace_category" || !item.parent_slug)), [categories, slug]);
  const families = useMemo(() => categories.filter((item) => item.parent_slug === slug && item.level === "service_family"), [categories, slug]);
  const familySlugs = useMemo(() => new Set(families.map((item) => item.slug)), [families]);
  const decisionCriteria = useMemo(() => getDecisionCriteria(slug), [slug]);

  const categoryServices = useMemo(() => services.filter((service) => service.service_category_slug === slug || familySlugs.has(service.service_category_slug)), [services, slug, familySlugs]);

  const providerCounts = useMemo(() => {
    const byMode = { organization: new Set(), individual: new Set(), technology_product: new Set() };
    for (const service of categoryServices) {
      const key = service.provider_type === "organization"
        ? service.provider_org_id
        : service.provider_type === "individual"
          ? service.provider_person_email
          : service.technology_product_id;
      if (key && byMode[service.provider_type]) byMode[service.provider_type].add(key);
    }
    return Object.fromEntries(Object.entries(byMode).map(([mode, set]) => [mode, set.size]));
  }, [categoryServices]);

  const familyCounts = useMemo(() => {
    const map = new Map();
    for (const service of categoryServices) {
      map.set(service.service_category_slug, (map.get(service.service_category_slug) || 0) + 1);
    }
    return map;
  }, [categoryServices]);

  const submitSearch = (event) => {
    event.preventDefault();
    const q = search.trim();
    navigate(`/DirectoryBusinesses?mode=organization&category=${encodeURIComponent(slug)}${q ? `&q=${encodeURIComponent(q)}` : ""}`);
  };

  if (categoriesLoading) {
    return <div className="min-h-screen bg-[#f7f4ef] px-6 py-20"><div className="max-w-6xl mx-auto h-64 rounded-3xl bg-white animate-pulse" /></div>;
  }

  if (!category) {
    return (
      <div className="min-h-screen bg-[#f7f4ef] px-6 py-20">
        <div className="max-w-2xl mx-auto text-center rounded-3xl bg-white border border-[#ded8cf] p-10">
          <Layers3 className="w-10 h-10 mx-auto text-black/15" />
          <h1 className="mt-4 text-2xl font-bold">Marketplace category not found</h1>
          <Link to="/marketplace"><Button className="mt-6 rounded-full bg-black text-white">Back to Marketplace</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f4ef]">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <Link to="/marketplace" className="inline-flex items-center gap-1.5 text-sm text-black/45 hover:text-black"><ArrowLeft className="w-4 h-4" /> Marketplace</Link>

        <section className="mt-5 rounded-[30px] bg-white border border-[#ded8cf] p-6 md:p-9 lg:p-12">
          <div className="grid lg:grid-cols-[1.35fr_.65fr] gap-10">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#144fd9]"><Sparkles className="w-4 h-4" /> Marketplace category</div>
              <h1 className="mt-4 text-4xl md:text-5xl font-black tracking-tight leading-tight">{category.name}</h1>
              {category.description && <p className="mt-4 max-w-3xl text-lg text-black/55 leading-relaxed">{category.description}</p>}

              <form onSubmit={submitSearch} className="mt-7 flex flex-col sm:flex-row gap-3 max-w-3xl">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search within ${category.name.toLowerCase()}...`} className="w-full h-12 rounded-xl border border-[#d8d1c7] bg-[#fcfbf8] pl-11 pr-4 text-sm outline-none focus:border-black/30" />
                </div>
                <Button type="submit" className="h-12 rounded-xl bg-black text-white hover:bg-black/80">Search <ArrowRight className="ml-2 w-4 h-4" /></Button>
              </form>
            </div>

            <div className="rounded-2xl border border-[#dcebdc] bg-[#f4fbf3] p-5">
              <div className="flex items-start gap-3">
                <HeartHandshake className="w-5 h-5 text-[#315d31] mt-0.5" />
                <div>
                  <p className="font-semibold text-[#315d31]">Member experience, not GAIN endorsement</p>
                  <p className="mt-1 text-sm text-black/55 leading-relaxed">Use member and client professional experience as additional context when building a shortlist. GAIN does not endorse, score, or rank firms based on its own opinion.</p>
                  <Link to="/recommendation-guidelines" className="mt-3 inline-flex text-xs font-semibold text-[#144fd9] items-center gap-1">How recommendations work <ArrowRight className="w-3.5 h-3.5" /></Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-7 grid md:grid-cols-3 gap-4">
          {PROVIDER_TYPES.map(({ mode, label, icon: Icon }) => (
            <Link key={mode} to={`/DirectoryBusinesses?mode=${mode}&category=${encodeURIComponent(slug)}`} className="group rounded-2xl bg-white border border-[#ded8cf] p-5 hover:shadow-md transition-all">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-[#eef3ff] flex items-center justify-center"><Icon className="w-5 h-5 text-[#144fd9]" /></div><div><p className="font-semibold">{label}</p><p className="text-xs text-black/40 mt-0.5">{providerCounts[mode] || 0} currently represented</p></div></div>
                <ArrowRight className="w-4 h-4 text-black/20 group-hover:text-[#144fd9] group-hover:translate-x-0.5 transition-all" />
              </div>
            </Link>
          ))}
        </section>

        <section className="mt-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-5">
            <div>
              <p className="text-xs uppercase tracking-[0.15em] font-semibold text-black/35">Narrow your search</p>
              <h2 className="mt-2 text-3xl font-black tracking-tight">Service families</h2>
              <p className="mt-2 text-sm text-black/50">Choose the specific kind of work you need, or browse the full category.</p>
            </div>
            <Link to={`/DirectoryBusinesses?mode=organization&category=${encodeURIComponent(slug)}`} className="inline-flex items-center gap-1 text-sm font-semibold text-[#144fd9]">Browse all {category.name} providers <ArrowRight className="w-4 h-4" /></Link>
          </div>

          {families.length === 0 ? (
            <div className="rounded-2xl border border-[#ded8cf] bg-white p-8 text-center text-black/45">No service families are configured for this category yet.</div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {families.map((family) => (
                <Link key={family.id} to={`/DirectoryBusinesses?mode=organization&category=${encodeURIComponent(slug)}&service=${encodeURIComponent(family.slug)}`} className="group rounded-2xl border border-[#ded8cf] bg-white p-4 hover:border-black/20 hover:shadow-sm transition-all">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold leading-snug">{family.name}</h3>
                      {family.description && <p className="mt-1.5 text-xs text-black/45 leading-relaxed line-clamp-2">{family.description}</p>}
                      <p className="mt-3 text-[11px] text-black/30">{familyCounts.get(family.slug) || 0} active service offering{(familyCounts.get(family.slug) || 0) === 1 ? "" : "s"}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 shrink-0 text-black/20 group-hover:text-[#144fd9]" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="mt-10 rounded-[26px] border border-[#ded8cf] bg-white p-6 md:p-8">
          <p className="text-xs uppercase tracking-[0.15em] font-semibold text-black/35">Buyer decision guide</p>
          <h2 className="mt-2 text-2xl md:text-3xl font-black tracking-tight">What should I compare?</h2>
          <p className="mt-2 text-sm text-black/50 max-w-3xl">These category-specific criteria are a comparison framework, not a GAIN recommendation or quality score. Missing information is neutral and does not count against a provider.</p>
          <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {decisionCriteria.map((criterion, index) => (
              <div key={criterion} className="rounded-2xl border border-[#ded8cf] bg-[#fcfbf8] p-4">
                <span className="text-[11px] font-bold text-[#144fd9]">{String(index + 1).padStart(2, "0")}</span>
                <p className="mt-2 text-sm font-semibold leading-snug">{criterion}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10 rounded-[26px] bg-slate-950 text-white p-6 md:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs uppercase tracking-[0.15em] font-semibold text-white/45">From discovery to decision</p>
              <h2 className="mt-2 text-2xl font-black">Build a shortlist, compare providers, then request proposals.</h2>
              <p className="mt-2 text-sm text-white/60 leading-relaxed">The marketplace is designed as a decision workflow—not a static directory. Filter by the criteria you care about, compare the options you choose side by side, then send the same project request to selected providers.</p>
            </div>
            <Link to={`/DirectoryBusinesses?mode=organization&category=${encodeURIComponent(slug)}`}><Button className="rounded-full bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 px-6">Start comparing providers <ArrowRight className="w-4 h-4 ml-2" /></Button></Link>
          </div>
        </section>
      </main>
    </div>
  );
}