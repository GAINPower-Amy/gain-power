import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { MARKETPLACE_INTENTS, marketplaceResultsUrl } from "@/lib/marketplaceDecisionFramework";
import {
  Search, ArrowRight, Building2, UserRound, Monitor, HeartHandshake, BadgeCheck,
  Repeat2, Users, Megaphone, MessageSquareText, Palette, Radio, Share2, Mail,
  DollarSign, ChartNoAxesCombined, SearchCheck, Database, Vote, Landmark, Cpu,
  BriefcaseBusiness, GraduationCap, Scale, ShieldCheck
} from "lucide-react";

const CATEGORY_ICONS = {
  "strategy-campaign-management": Users,
  "communications-messaging-pr": MessageSquareText,
  "creative-content-production": Palette,
  "advertising-paid-media": Megaphone,
  "digital-social-creators-influencers": Share2,
  "direct-mail-print-merchandise": Mail,
  "fundraising": DollarSign,
  "polling-public-opinion": ChartNoAxesCombined,
  "research-political-intelligence": SearchCheck,
  "data-analytics-targeting": Database,
  "organizing-field-voter-contact": Vote,
  "advocacy-public-affairs-government-relations": Landmark,
  "technology-software-ai": Cpu,
  "talent-staffing-hr": BriefcaseBusiness,
  "training-coaching-organizational-development": GraduationCap,
  "legal-compliance-accounting-operations": Scale,
  "specialized-election-services": ShieldCheck,
};

const PROVIDER_TYPES = [
  { mode: "organization", label: "Consultants & Firms", description: "Agencies, consulting firms, vendors and service providers.", icon: Building2 },
  { mode: "individual", label: "Independent Consultants", description: "Freelancers, solo consultants and specialized professionals.", icon: UserRound },
  { mode: "technology_product", label: "Technology & Tools", description: "Platforms, products and technology built for political work.", icon: Monitor },
];

export default function MarketplaceHome() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const { data: categories = [] } = useQuery({
    queryKey: ["marketplace-home-categories"],
    queryFn: () => base44.entities.ServiceCategory.filter({ status: "active" }, "sort_order", 500),
  });

  const { data: services = [] } = useQuery({
    queryKey: ["marketplace-home-services"],
    queryFn: () => base44.entities.ProviderService.filter({ status: "active" }, "-featured", 5000),
  });

  const topCategories = useMemo(
    () => categories.filter((category) => category.level === "marketplace_category" || !category.parent_slug),
    [categories]
  );

  const categoryBySlug = useMemo(() => new Map(categories.map((category) => [category.slug, category])), [categories]);

  const providerCounts = useMemo(() => {
    const counts = new Map();
    for (const service of services) {
      const category = categoryBySlug.get(service.service_category_slug);
      const topSlug = category?.parent_slug || category?.slug || service.service_category_slug;
      if (!topSlug) continue;
      if (!counts.has(topSlug)) counts.set(topSlug, new Set());
      const providerKey = service.provider_type === "organization"
        ? service.provider_org_id
        : service.provider_type === "individual"
          ? service.provider_person_email
          : service.technology_product_id;
      if (providerKey) counts.get(topSlug).add(`${service.provider_type}:${providerKey}`);
    }
    return counts;
  }, [services, categoryBySlug]);

  const submitSearch = (event) => {
    event.preventDefault();
    const q = search.trim();
    navigate(`/ServicesHub?mode=organization${q ? `&q=${encodeURIComponent(q)}` : ""}`);
  };

  return (
    <div className="min-h-screen bg-[#f7f4ef]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10">
        <div className="rounded-[32px] bg-slate-950 text-white overflow-hidden px-6 py-12 md:px-12 md:py-16 lg:px-16 lg:py-20 relative">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,_#12ccf7,_transparent_32%),radial-gradient(circle_at_bottom_left,_#bffa30,_transparent_30%)]" />
          <div className="relative max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-white/80">
              <HeartHandshake className="w-4 h-4 text-[#bffa30]" /> GAIN Power Marketplace
            </div>
            <h1 className="mt-6 text-4xl md:text-6xl font-black tracking-tight leading-[0.98]">Who do you need to get the work done?</h1>
            <p className="mt-5 max-w-3xl text-lg md:text-xl leading-relaxed text-white/70">Find political consultants, firms, independent specialists and technology by what you actually need — then evaluate them using factual marketplace information and member-submitted professional experience.</p>

            <form onSubmit={submitSearch} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-3xl">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-black/30" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Try: pollster, direct mail, compliance, texting, fundraising..." className="h-14 w-full rounded-2xl bg-white pl-12 pr-4 text-sm text-black outline-none" />
              </div>
              <Button type="submit" className="h-14 rounded-2xl bg-[#12ccf7] px-7 text-black hover:bg-[#12ccf7]/90 font-bold">Search Marketplace <ArrowRight className="ml-2 w-4 h-4" /></Button>
            </form>

            <div className="mt-6 flex flex-wrap gap-2 text-xs text-white/60">
              <span>Not sure where to start?</span>
              <a href="#categories" className="font-semibold text-white underline underline-offset-4">Browse by what you need</a>
              <span>or</span>
              <Link to="/recommendation-guidelines" className="font-semibold text-white underline underline-offset-4">see how GAIN recommendations work</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid md:grid-cols-3 gap-4">
          {PROVIDER_TYPES.map(({ mode, label, description, icon: Icon }) => (
            <Link key={mode} to={`/ServicesHub?mode=${mode}`} className="group rounded-2xl border border-[#ded8cf] bg-white p-5 hover:shadow-md transition-all">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#eef3ff] flex items-center justify-center"><Icon className="w-5 h-5 text-[#144fd9]" /></div>
                <div className="flex-1">
                  <h2 className="font-semibold text-lg group-hover:text-[#144fd9] transition-colors">{label}</h2>
                  <p className="mt-1 text-sm text-black/50 leading-relaxed">{description}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#144fd9]">Browse <ArrowRight className="w-3.5 h-3.5" /></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-10">
        <div className="rounded-[26px] border border-[#ded8cf] bg-white p-6 md:p-8">
          <p className="text-xs uppercase tracking-[0.16em] font-semibold text-black/35">Start with the job to be done</p>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight mt-2">I need to…</h2>
          <p className="text-sm text-black/50 mt-2 max-w-2xl">You do not need to know GAIN's taxonomy. Choose the task and we will route you into the right category, service family and provider type.</p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {MARKETPLACE_INTENTS.map((intent) => (
              <Link key={`${intent.mode}:${intent.service}`} to={marketplaceResultsUrl(intent)} className="rounded-full border border-[#d8d1c7] bg-[#fcfbf8] px-4 py-2.5 text-sm font-semibold text-black/65 hover:border-[#144fd9] hover:text-[#144fd9] transition-colors">
                {intent.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] font-semibold text-black/35">Browse the political marketplace</p>
            <h2 className="text-3xl md:text-4xl font-black tracking-tight mt-2">What do you need help with?</h2>
            <p className="text-black/50 mt-2 max-w-2xl">Categories and service families come directly from the live GAIN marketplace taxonomy.</p>
          </div>
          <Link to="/ServicesHub?mode=organization" className="hidden md:inline-flex text-sm font-semibold text-[#144fd9] items-center gap-1">Browse everything <ArrowRight className="w-4 h-4" /></Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {topCategories.map((category) => {
            const Icon = CATEGORY_ICONS[category.slug] || Radio;
            const count = providerCounts.get(category.slug)?.size || 0;
            const familyCount = categories.filter((item) => item.parent_slug === category.slug && item.level === "service_family").length;
            return (
              <Link key={category.id} to={`/marketplace/category/${category.slug}`} className="group rounded-2xl border border-[#ded8cf] bg-white p-5 hover:border-black/20 hover:shadow-[0_10px_28px_rgba(30,25,20,0.08)] transition-all">
                <div className="flex items-start justify-between gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#f2efe8] flex items-center justify-center group-hover:bg-[#eef3ff] transition-colors"><Icon className="w-5 h-5 text-black/60 group-hover:text-[#144fd9]" /></div>
                  <ArrowRight className="w-4 h-4 text-black/20 group-hover:text-[#144fd9] group-hover:translate-x-0.5 transition-all" />
                </div>
                <h3 className="mt-4 font-semibold text-lg leading-snug">{category.name}</h3>
                {category.description && <p className="mt-2 text-sm text-black/50 leading-relaxed line-clamp-3">{category.description}</p>}
                <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-xs text-black/35">
                  <span>{familyCount} service famil{familyCount === 1 ? "y" : "ies"}</span>
                  {count > 0 && <span>{count} provider{count === 1 ? "" : "s"} currently listed</span>}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="rounded-[28px] border border-[#dcebdc] bg-[#f4fbf3] p-6 md:p-8">
          <div className="grid lg:grid-cols-[1.1fr_1fr] gap-8 items-start">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#315d31]"><HeartHandshake className="w-4 h-4" /> Member experience, clearly attributed</div>
              <h2 className="text-2xl md:text-3xl font-black mt-3 tracking-tight">Professional context, not a GAIN endorsement score.</h2>
              <p className="mt-3 text-black/60 leading-relaxed">GAIN helps you discover and compare options. Recommendations shown in the marketplace come from members or clients with relevant professional experience; they are not GAIN endorsements or anonymous star ratings.</p>
              <Link to="/recommendation-guidelines" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[#144fd9]">Read the recommendation guidelines <ArrowRight className="w-4 h-4" /></Link>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="rounded-2xl border border-[#dcebdc] bg-white p-4"><BadgeCheck className="w-5 h-5 text-[#315d31]" /><p className="mt-3 font-semibold text-sm">Verified experience</p><p className="mt-1 text-xs text-black/45 leading-relaxed">Context matters more than anonymous opinion.</p></div>
              <div className="rounded-2xl border border-[#dcebdc] bg-white p-4"><Repeat2 className="w-5 h-5 text-[#315d31]" /><p className="mt-3 font-semibold text-sm">Repeat relationships</p><p className="mt-1 text-xs text-black/45 leading-relaxed">See who clients and partners chose to work with again.</p></div>
              <div className="rounded-2xl border border-[#dcebdc] bg-white p-4"><HeartHandshake className="w-5 h-5 text-[#315d31]" /><p className="mt-3 font-semibold text-sm">Client themes</p><p className="mt-1 text-xs text-black/45 leading-relaxed">See what clients and members say they hired the provider to do well.</p></div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
