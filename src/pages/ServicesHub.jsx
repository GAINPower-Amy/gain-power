import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, SlidersHorizontal, Building2, UserRound, Monitor, ShieldCheck, MapPin, ExternalLink, MessageSquare, Sparkles, BadgeCheck, Repeat2, UserRoundCheck, Scale, HeartHandshake, ChevronRight, Bookmark } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import RequestIntroDialog from "@/components/directory/RequestIntroDialog";
import RFPRequestDialog from "@/components/directory/RFPRequestDialog";
import MarketplaceTagPicker from "@/components/marketplace/MarketplaceTagPicker";


const PROVIDER_MODES = [
  { value: "organization", label: "Consultants & Firms", icon: Building2 },
  { value: "individual", label: "Independent Consultants", icon: UserRound },
  { value: "technology_product", label: "Technology & Tools", icon: Monitor },
];

const AVAILABILITY_LABELS = {
  accepting: "Accepting Clients",
  limited: "Limited Availability",
  paused: "Not Currently Accepting",
};

const PROVIDER_POSITION_LABELS = {
  politically_specialized: "Politically Specialized",
  politically_experienced: "Politically Experienced",
  general_market_supplier: "General-Market Supplier",
};

const OWNERSHIP_FILTERS = [
  { field: "women_owned", label: "Women-Owned" },
  { field: "veteran_owned", label: "Veteran-Owned" },
  { field: "black_owned", label: "Black-Owned" },
  { field: "latino_owned", label: "Latino-Owned" },
  { field: "lgbtq_owned", label: "LGBTQ+-Owned" },
];

const PRICING_LABELS = {
  retainer: "Retainer",
  commission_percentage: "Commission",
  hourly: "Hourly",
  fixed_project: "Fixed Project",
  subscription: "Subscription",
  usage_based: "Usage Based",
  custom_proposal: "Custom Proposal",
  free: "Free",
  other: "Custom Pricing",
};

export default function ServicesHub() {
  const { user } = useAuth();
  const urlParams = new URLSearchParams(window.location.search);
  const requestedMode = urlParams.get("mode");
  const requestedSearch = urlParams.get("q") || "";
  const requestedCategory = urlParams.get("category") || "";
  const requestedService = urlParams.get("service") || "";
  const [mode, setMode] = useState(PROVIDER_MODES.some(item => item.value === requestedMode) ? requestedMode : "organization");
  const [search, setSearch] = useState(requestedSearch);
  const [topCategory, setTopCategory] = useState(requestedCategory);
  const [serviceFamily, setServiceFamily] = useState(requestedService);
  const [availability, setAvailability] = useState("");
  const [geography, setGeography] = useState("");
  const [providerMarketPosition, setProviderMarketPosition] = useState("");
  const [selectedOwnership, setSelectedOwnership] = useState([]);
  const [exclusiveOnly, setExclusiveOnly] = useState(false);
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedIntro, setSelectedIntro] = useState(null);
  const [compareList, setCompareList] = useState([]);
  const [rfpDialogOpen, setRfpDialogOpen] = useState(false);
  const [sortBy, setSortBy] = useState("relevance");

  const { data: shortlist = { organization_ids: [], technology_product_ids: [] }, refetch: refetchShortlist } = useQuery({
    queryKey: ["my-marketplace-shortlist"],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMyMarketplaceShortlist", {});
      return response?.data?.shortlist || { organization_ids: [], technology_product_ids: [] };
    },
  });

  const shortlistIds = mode === "technology_product" ? shortlist.technology_product_ids || [] : shortlist.organization_ids || [];
  const toggleShortlist = async (providerId) => {
    await base44.functions.invoke("toggleMarketplaceShortlist", { mode, provider_id: providerId });
    await refetchShortlist();
  };

  const { data: services = [], isLoading: servicesLoading } = useQuery({
    queryKey: ["marketplace-provider-services"],
    queryFn: () => base44.entities.ProviderService.filter({ status: "active" }, "-featured", 5000),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["marketplace-service-categories"],
    queryFn: () => base44.entities.ServiceCategory.filter({ status: "active" }, "sort_order", 500),
  });

  const referencedTagSlugs = useMemo(() => [...new Set(services.flatMap(service => [
    ...(service.capability_tag_slugs || []),
    ...(service.marketplace_tag_slugs || []),
  ]))], [services]);
  const { data: marketplaceTags = [] } = useQuery({
    queryKey: ["marketplace-controlled-tags", referencedTagSlugs.join("|")],
    queryFn: () => referencedTagSlugs.length
      ? base44.entities.MarketplaceTag.filter({ status: "active", slug: { $in: referencedTagSlugs } }, "name", 5000)
      : [],
  });

  const organizationIds = useMemo(
    () => [...new Set(services.filter(service => service.provider_type === "organization").map(service => service.provider_org_id).filter(Boolean))],
    [services]
  );

  const technologyIds = useMemo(
    () => [...new Set(services.filter(service => service.provider_type === "technology_product").map(service => service.technology_product_id).filter(Boolean))],
    [services]
  );

  const { data: orgs = [] } = useQuery({
    queryKey: ["marketplace-provider-orgs", organizationIds.join("|")],
    queryFn: async () => {
      if (!organizationIds.length) return [];
      const response = await base44.functions.invoke("getMarketplaceProvidersByIds", { mode: "organization", ids: organizationIds });
      return response?.data?.providers || [];
    },
    enabled: organizationIds.length > 0,
  });

  const { data: tech = [] } = useQuery({
    queryKey: ["marketplace-provider-tech", technologyIds.join("|")],
    queryFn: async () => {
      if (!technologyIds.length) return [];
      const response = await base44.functions.invoke("getMarketplaceProvidersByIds", { mode: "technology_product", ids: technologyIds });
      return response?.data?.providers || [];
    },
    enabled: technologyIds.length > 0,
  });

  const { data: trustSignals = {} } = useQuery({
    queryKey: ["marketplace-trust-signals", organizationIds.join("|")],
    queryFn: async () => {
      if (!organizationIds.length) return {};
      const merged = {};
      for (let i = 0; i < organizationIds.length; i += 200) {
        const response = await base44.functions.invoke("getMarketplaceTrustSignals", { org_ids: organizationIds.slice(i, i + 200) });
        Object.assign(merged, response?.data?.signals || {});
      }
      return merged;
    },
    enabled: mode === "organization" && organizationIds.length > 0,
  });

  const { data: people = [] } = useQuery({
    queryKey: ["marketplace-provider-people"],
    queryFn: () => base44.entities.MemberProfile.filter({ status: "approved" }, "full_name", 5000),
  });

  const orgMap = useMemo(() => new Map(orgs.map((org) => [org.id, org])), [orgs]);
  const peopleMap = useMemo(() => new Map(people.map((person) => [person.user_email, person])), [people]);
  const techMap = useMemo(() => new Map(tech.map((product) => [product.id, product])), [tech]);
  const categoryMap = useMemo(() => new Map(categories.map((item) => [item.slug, item])), [categories]);
  const topCategories = useMemo(
    () => categories.filter((item) => item.level === "marketplace_category" || !item.parent_slug),
    [categories]
  );
  const serviceFamiliesByParent = useMemo(() => {
    const grouped = new Map();
    categories.filter((item) => item.level === "service_family" && item.parent_slug).forEach((item) => {
      if (!grouped.has(item.parent_slug)) grouped.set(item.parent_slug, []);
      grouped.get(item.parent_slug).push(item);
    });
    return grouped;
  }, [categories]);

  const visibleServiceFamilies = useMemo(
    () => (serviceFamiliesByParent.get(topCategory) || [])
      .filter((item) => !item.applies_to || item.applies_to.includes(mode)),
    [serviceFamiliesByParent, topCategory, mode]
  );

  const tagMap = useMemo(() => new Map(marketplaceTags.map(tag => [tag.slug, tag])), [marketplaceTags]);
  const assignedTagSlugs = useMemo(() => new Set(services.flatMap(service => [
    ...(service.capability_tag_slugs || []),
    ...(service.marketplace_tag_slugs || []),
  ])), [services]);
  const availableTags = useMemo(() => marketplaceTags.filter(tag => assignedTagSlugs.has(tag.slug) && (!tag.applies_to || tag.applies_to.includes(mode))), [marketplaceTags, assignedTagSlugs, mode]);
  const serviceTags = service => [...(service.capability_tag_slugs || []), ...(service.marketplace_tag_slugs || [])];

  const providers = useMemo(() => {
    const grouped = new Map();
    services
      .filter((service) => service.provider_type === mode)
      .forEach((service) => {
        const key = service.provider_type === "organization"
          ? service.provider_org_id
          : service.provider_type === "individual"
            ? service.provider_person_email
            : service.technology_product_id;
        if (!key) return;
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key).push(service);
      });

    return Array.from(grouped.entries()).map(([key, providerServices]) => {
      const provider = mode === "organization" ? orgMap.get(key) : mode === "individual" ? peopleMap.get(key) : techMap.get(key);
      return { key, provider, services: providerServices };
    }).filter(({ provider }) => !!provider);
  }, [services, mode, orgMap, peopleMap, techMap]);

  const filteredProviders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return providers.map((entry) => {
      let matchingServices = entry.services;
      if (mode === "organization") {
        const org = entry.provider;
        const geographyHaystack = [
          org.primary_location,
          org.geography_scope,
          ...(org.states_served || []),
          ...(org.geography_regions || []),
          org.remote_only ? "remote" : "",
        ].filter(Boolean).join(" ").toLowerCase();
        if (geography.trim() && !geographyHaystack.includes(geography.trim().toLowerCase())) matchingServices = [];
        if (providerMarketPosition && org.provider_market_position !== providerMarketPosition) matchingServices = [];
        if (selectedOwnership.length && !selectedOwnership.some((field) => org[field])) matchingServices = [];
        if (exclusiveOnly && !org.progressive_clients_only) matchingServices = [];
      }
      if (serviceFamily) {
        matchingServices = matchingServices.filter((service) => service.service_category_slug === serviceFamily);
      } else if (topCategory) {
        matchingServices = matchingServices.filter((service) => {
          if (service.service_category_slug === topCategory) return true;
          return categoryMap.get(service.service_category_slug)?.parent_slug === topCategory;
        });
      }
      if (availability) matchingServices = matchingServices.filter((service) => service.availability_status === availability);
      if (selectedTags.length) matchingServices = matchingServices.filter(service => selectedTags.every(slug => serviceTags(service).includes(slug)));
      if (q) {
        matchingServices = matchingServices.filter((service) => {
          const serviceCategory = categoryMap.get(service.service_category_slug);
          const categoryName = serviceCategory?.name || "";
          const parentCategoryName = categoryMap.get(serviceCategory?.parent_slug)?.name || "";
          return service.title?.toLowerCase().includes(q) ||
            service.description?.toLowerCase().includes(q) ||
            categoryName.toLowerCase().includes(q) ||
            parentCategoryName.toLowerCase().includes(q) ||
            service.provider_name?.toLowerCase().includes(q) ||
            serviceTags(service).some(slug => tagMap.get(slug)?.name?.toLowerCase().includes(q));
        });
      }
      return { ...entry, matchingServices };
    }).filter((entry) => entry.matchingServices.length > 0)
      .sort((a, b) => {
        const aTrust = mode === "organization" ? trustSignals[a.key] || {} : {};
        const bTrust = mode === "organization" ? trustSignals[b.key] || {} : {};
        if (sortBy === "recommended") return (bTrust.recommendation_count || 0) - (aTrust.recommendation_count || 0) || (bTrust.verified_count || 0) - (aTrust.verified_count || 0);
        if (sortBy === "verified") return (bTrust.verified_count || 0) - (aTrust.verified_count || 0) || (bTrust.recommendation_count || 0) - (aTrust.recommendation_count || 0);
        if (sortBy === "repeat") return (bTrust.repeat_relationship_count || 0) - (aTrust.repeat_relationship_count || 0) || (bTrust.recommendation_count || 0) - (aTrust.recommendation_count || 0);
        if (sortBy === "accepting") {
          const aAccepting = a.matchingServices.some(service => service.availability_status === "accepting") ? 1 : 0;
          const bAccepting = b.matchingServices.some(service => service.availability_status === "accepting") ? 1 : 0;
          if (aAccepting !== bAccepting) return bAccepting - aAccepting;
        }
        if (sortBy === "recently_confirmed" && mode === "organization") {
          const aTime = a.provider.marketplace_last_confirmed_at ? new Date(a.provider.marketplace_last_confirmed_at).getTime() : 0;
          const bTime = b.provider.marketplace_last_confirmed_at ? new Date(b.provider.marketplace_last_confirmed_at).getTime() : 0;
          if (aTime !== bTime) return bTime - aTime;
        }
        if (sortBy === "recently_updated" && mode === "organization") {
          const aTime = a.provider.marketplace_last_updated_at ? new Date(a.provider.marketplace_last_updated_at).getTime() : 0;
          const bTime = b.provider.marketplace_last_updated_at ? new Date(b.provider.marketplace_last_updated_at).getTime() : 0;
          if (aTime !== bTime) return bTime - aTime;
        }
        if (sortBy === "az") return a.services[0]?.provider_name?.localeCompare(b.services[0]?.provider_name || "") || 0;

        // Relevance is intentionally neutral: taxonomy/service fit first, then A-Z.
        // Recommendations, profile completeness, claim status, sponsorship, and missing fields never boost or penalize default ranking.
        const aMatch = a.matchingServices.length;
        const bMatch = b.matchingServices.length;
        if (aMatch !== bMatch) return bMatch - aMatch;
        return a.services[0]?.provider_name?.localeCompare(b.services[0]?.provider_name || "") || 0;
      });
  }, [providers, mode, topCategory, serviceFamily, availability, geography, providerMarketPosition, selectedOwnership, exclusiveOnly, selectedTags, search, categoryMap, tagMap, trustSignals, sortBy]);

  const clearFilters = () => {
    setSearch("");
    setTopCategory("");
    setServiceFamily("");
    setAvailability("");
    setGeography("");
    setProviderMarketPosition("");
    setSelectedOwnership([]);
    setExclusiveOnly(false);
    setSelectedTags([]);
  };

  const getProviderMeta = (entry) => {
    if (mode === "organization") {
      const org = entry.provider;
      return {
        name: org.org_name,
        subtitle: org.tagline,
        image: org.logo,
        location: org.primary_location,
        verified: org.is_verified || org.verification_status === "verified",
        profileUrl: `/org/${org.slug || org.id}`,
        website: org.website,
        vendor: org,
        ownership: [
          org.women_owned && "Women-Owned",
          org.veteran_owned && "Veteran-Owned",
          org.black_owned && "Black-Owned",
          org.latino_owned && "Latino-Owned",
          org.aapi_owned && "AAPI-Owned",
          org.lgbtq_owned && "LGBTQ+-Owned",
        ].filter(Boolean),
        marketPosition: PROVIDER_POSITION_LABELS[org.provider_market_position] || "",
        exclusiveFocus: !!org.progressive_clients_only,
      };
    }
    if (mode === "individual") {
      const person = entry.provider;
      return {
        name: person.full_name,
        subtitle: [person.current_title, person.current_employer].filter(Boolean).join(" · "),
        image: person.headshot,
        location: person.location,
        verified: entry.services.some((service) => service.provider_person_email === person.user_email),
        profileUrl: `/MemberProfileView?email=${encodeURIComponent(person.user_email)}`,
        website: person.website,
        vendor: { id: person.user_email, org_name: person.full_name },
        ownership: [],
        marketPosition: "",
        exclusiveFocus: false,
      };
    }
    const product = entry.provider;
    return {
      name: product.name || product.product_name,
      subtitle: product.tagline || product.description,
      image: product.logo || product.logo_url,
      location: null,
      verified: !!product.is_verified,
      profileUrl: product.id ? `/TechnologyProductDetail?id=${product.id}` : "#",
      website: product.website || product.website_url,
      vendor: { id: product.id, org_name: product.name || product.product_name },
      ownership: [],
      marketPosition: "",
      exclusiveFocus: false,
    };
  };

  const activeModeLabel = PROVIDER_MODES.find((item) => item.value === mode)?.label || "Providers";

  return (
    <div className="min-h-screen bg-[#f7f4ef]">
      <section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10">
          <div className="relative bg-slate-900 rounded-3xl overflow-hidden mb-6 p-8 md:p-12 lg:p-16 shadow-2xl">
            <div className="absolute inset-0">
              <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop" alt="Background" className="w-full h-full object-cover opacity-20 mix-blend-overlay" />
              <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/90 to-transparent" />
            </div>
            <div className="relative z-10 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-xs font-semibold mb-6 backdrop-blur-md">
                <Building2 className="w-4 h-4 text-[#12ccf7]" />
                GAIN Marketplace
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight mb-6 leading-tight">
                The GAIN Power <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#12ccf7] to-[#bffa30]">Marketplace</span>.
              </h1>
              <p className="text-lg text-slate-300 mb-4 max-w-2xl leading-relaxed">
                Find the people, firms, and tools you can hire — with recommendations grounded in real professional experience.
              </p>
              <div className="mb-8 inline-flex max-w-2xl items-start gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-slate-200 backdrop-blur-md">
                <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-[#bffa30]" />
                <p><strong className="text-white">Member recommendations, not GAIN endorsements.</strong> GAIN can show what members and clients say they hired a provider to do, while keeping discovery and default ordering neutral. Serious concerns go through a separate moderation process.</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Link to="/Apply?intent=org">
                  <Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full h-12 px-8 font-bold text-sm tracking-wider uppercase w-full sm:w-auto shadow-[0_0_20px_rgba(18,204,247,0.3)]">
                    List Your Firm
                  </Button>
                </Link>
                <Button onClick={() => window.scrollTo({ top: 700, behavior: "smooth" })} variant="outline" className="bg-transparent border-white/20 text-white hover:bg-white/10 rounded-full h-12 px-8 font-bold text-sm tracking-wider uppercase w-full sm:w-auto">
                  Browse Marketplace
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {PROVIDER_MODES.map((item) => {
                  const Icon = item.icon;
                  const active = mode === item.value;
                  return <button key={item.value} onClick={() => { setMode(item.value); setCompareList([]); clearFilters(); }} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-all ${active ? "bg-[#12ccf7] text-black border-[#12ccf7]" : "bg-white/5 border-white/20 text-white/80 hover:border-white/40"}`}><Icon className="w-4 h-4" />{item.label}</button>;
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-10">
        <div className="bg-[#fbf7f1] border border-[#ded8cf] rounded-[22px] p-4 md:p-5 shadow-sm mb-7">
          <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_240px_260px_210px] gap-3">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${activeModeLabel.toLowerCase()} by service or expertise...`} className="w-full h-[50px] pl-11 pr-4 rounded-xl bg-white border border-[#d8d1c7] text-sm focus:outline-none focus:border-black/30" />
            </div>
            <select
              aria-label="Marketplace category"
              value={topCategory}
              onChange={(e) => {
                setTopCategory(e.target.value);
                setServiceFamily("");
              }}
              className="h-[50px] rounded-xl bg-white border border-[#d8d1c7] px-3 text-sm focus:outline-none"
            >
              <option value="">All categories</option>
              {topCategories
                .filter((item) => !item.applies_to || item.applies_to.includes(mode))
                .map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
            </select>
            <select
              aria-label="Service family"
              value={serviceFamily}
              onChange={(e) => setServiceFamily(e.target.value)}
              disabled={!topCategory}
              className="h-[50px] rounded-xl bg-white border border-[#d8d1c7] px-3 text-sm focus:outline-none disabled:bg-black/[0.03] disabled:text-black/35"
            >
              <option value="">{topCategory ? "All service families" : "Choose a category first"}</option>
              {visibleServiceFamilies.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}
            </select>
            <select value={availability} onChange={(e) => setAvailability(e.target.value)} className="h-[50px] rounded-xl bg-white border border-[#d8d1c7] px-3 text-sm focus:outline-none">
              <option value="">Any availability</option>
              <option value="accepting">Accepting clients</option>
              <option value="limited">Limited availability</option>
            </select>
          </div>
          {mode === "organization" && (
            <div className="mt-5 pt-5 border-t border-[#ded8cf]">
              <div className="mb-3">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-black/40">Provider details</p>
                <p className="text-xs text-black/45 mt-1">These filters describe the provider—not the services taxonomy.</p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-[280px_280px_1fr] gap-4">
                <div>
                  <label htmlFor="marketplace-geography" className="text-xs font-semibold text-black/60">Location or geography</label>
                  <div className="relative mt-2">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
                    <input
                      id="marketplace-geography"
                      value={geography}
                      onChange={(e) => setGeography(e.target.value)}
                      placeholder="City, state, region, national, or remote"
                      className="w-full h-11 pl-10 pr-3 rounded-xl bg-white border border-[#d8d1c7] text-sm focus:outline-none focus:border-black/30"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="provider-market-position" className="text-xs font-semibold text-black/60">Provider market position</label>
                  <select
                    id="provider-market-position"
                    value={providerMarketPosition}
                    onChange={(e) => setProviderMarketPosition(e.target.value)}
                    className="w-full h-11 mt-2 rounded-xl bg-white border border-[#d8d1c7] px-3 text-sm focus:outline-none"
                  >
                    <option value="">All provider types</option>
                    <option value="politically_specialized">Politically specialized</option>
                    <option value="politically_experienced">Politically experienced</option>
                    <option value="general_market_supplier">General-market supplier</option>
                  </select>
                </div>
                <div>
                  <p className="text-xs font-semibold text-black/60">Ownership <span className="font-normal text-black/40">(match any selected)</span></p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {OWNERSHIP_FILTERS.map((item) => {
                      const active = selectedOwnership.includes(item.field);
                      return (
                        <button
                          key={item.field}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSelectedOwnership(active
                            ? selectedOwnership.filter((field) => field !== item.field)
                            : [...selectedOwnership, item.field])}
                          className={`rounded-full border px-3 py-2 text-xs font-semibold transition-all ${active ? "bg-black text-white border-black" : "bg-white text-black/55 border-[#d8d1c7] hover:border-black/30"}`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              <label className="flex items-start gap-2.5 mt-4 rounded-xl bg-[#eef3ff] border border-[#d8e3ff] px-3.5 py-3 text-sm text-[#123b9f] cursor-pointer">
                <input type="checkbox" checked={exclusiveOnly} onChange={(e) => setExclusiveOnly(e.target.checked)} className="mt-0.5 accent-[#144fd9]" />
                <span><strong>Exclusive Democratic &amp; progressive focus</strong><span className="block text-xs font-normal text-[#123b9f]/70 mt-0.5">Only show firms that report working exclusively with Democratic and progressive campaigns and organizations.</span></span>
              </label>
            </div>
          )}
          {availableTags.length > 0 && <div className="mt-4"><MarketplaceTagPicker
            label="Refine by capability or expertise"
            helpText="Only tags currently attached to active marketplace services are shown."
            tags={availableTags}
            selected={selectedTags}
            onChange={setSelectedTags}
            maxVisible={24}
          /></div>}
          {(search || topCategory || serviceFamily || availability || geography || providerMarketPosition || selectedOwnership.length > 0 || exclusiveOnly || selectedTags.length > 0) && <button onClick={clearFilters} className="text-xs font-semibold text-black/45 hover:text-black mt-3 inline-flex items-center gap-1"><SlidersHorizontal className="w-3.5 h-3.5" /> Clear filters</button>}
        </div>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-5">
          <div>
            <span className="font-semibold">{filteredProviders.length}</span> <span className="text-black/45 text-sm">{activeModeLabel.toLowerCase()}</span>
            <p className="text-xs text-black/40 mt-1">Most Relevant uses only the services and criteria in your search. GAIN does not boost firms for recommendations, profile completeness, claim status, or sponsorship.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/marketplace/shortlist" className="inline-flex items-center gap-1.5 rounded-full border border-[#d8d1c7] bg-white px-3 py-2 text-xs font-semibold text-black/55 hover:text-[#144fd9]"><Bookmark className="w-3.5 h-3.5" /> Shortlist</Link>
            {(mode === "organization" || mode === "technology_product") && compareList.length > 0 && <span className="text-xs font-semibold text-[#144fd9]">{compareList.length} selected</span>}
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="h-10 rounded-xl bg-white border border-[#d8d1c7] px-3 text-sm focus:outline-none">
              <option value="relevance">Most Relevant</option>
              {mode === "organization" && <option value="recommended">Most Member Recommendations</option>}
              {mode === "organization" && <option value="verified">Most Verified Client Experiences</option>}
              {mode === "organization" && <option value="repeat">Most Repeat Relationships</option>}
              {mode === "organization" && <option value="recently_confirmed">Recently Confirmed</option>}
              {mode === "organization" && <option value="recently_updated">Recently Updated</option>}
              <option value="accepting">Confirmed Accepting Clients First</option>
              <option value="az">A–Z</option>
            </select>
          </div>
        </div>

        {servicesLoading ? (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">{Array(6).fill(0).map((_, i) => <div key={i} className="h-[390px] bg-white border border-[#ded8cf] rounded-[22px] animate-pulse" />)}</div>
        ) : filteredProviders.length === 0 ? (
          <div className="bg-white border border-[#ded8cf] rounded-[22px] py-20 px-6 text-center">
            <Sparkles className="w-10 h-10 text-black/15 mx-auto mb-4" />
            <h2 className="text-xl font-semibold">No providers match yet.</h2>
            <p className="text-sm text-black/45 mt-2 max-w-lg mx-auto">This lane only includes providers with explicit active services for hire. That keeps organizational program work separate from commercial services.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredProviders.map((entry) => {
              const meta = getProviderMeta(entry);
              const visibleServices = entry.matchingServices.slice(0, 4);
              const firstService = visibleServices[0];
              const confirmed = entry.matchingServices.some((service) => service.provider_confirmation_status === "confirmed");
              const accepting = confirmed && entry.matchingServices.some((service) => service.availability_status === "accepting");
              const trust = mode === "organization" ? trustSignals[entry.key] || {} : {};
              const selectedForCompare = compareList.includes(entry.key);
              const savedToShortlist = shortlistIds.includes(entry.key);
              return (
                <article key={entry.key} className="bg-white border border-[#ded8cf] rounded-[22px] overflow-hidden flex flex-col hover:shadow-[0_10px_28px_rgba(30,25,20,0.10)] transition-all">
                  <div className="h-24 bg-[#ece6dc] relative overflow-hidden">
                    {mode === "organization" && entry.provider.cover_image && <img src={entry.provider.cover_image} alt="" className="w-full h-full object-cover" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    {entry.matchingServices.some((service) => service.featured) && <Badge className="absolute top-3 right-3 bg-white text-black border-0">Featured</Badge>}
                  </div>

                  <div className="p-6 pt-0 flex flex-col flex-1">
                    <div className="flex items-end justify-between gap-3 -mt-8 relative z-10">
                      <div className="w-16 h-16 rounded-2xl bg-white border-[3px] border-white shadow-md overflow-hidden flex items-center justify-center">
                        {meta.image ? <img src={meta.image} alt={meta.name} className="w-full h-full object-cover" /> : <Building2 className="w-7 h-7 text-black/20" />}
                      </div>
                      {accepting ? <span className="mb-1 text-[11px] font-semibold rounded-full bg-[#eef7d5] text-[#35520b] border border-[#dcecb2] px-2.5 py-1">Accepting Clients</span> : !confirmed ? <span className="mb-1 text-[11px] font-semibold rounded-full bg-[#f4f1eb] text-black/55 border border-[#ded8cf] px-2.5 py-1">GAIN Basic Listing</span> : null}
                    </div>

                    <div className="mt-4">
                      <div className="flex items-center gap-2">
                        <h2 className="font-serif text-[25px] leading-tight font-semibold tracking-[-0.02em]">{meta.name}</h2>
                        {meta.verified && <ShieldCheck className="w-4 h-4 text-[#144fd9] shrink-0" />}
                      </div>
                      {meta.subtitle && <p className="text-sm text-black/50 mt-1.5 line-clamp-2 leading-relaxed">{meta.subtitle}</p>}
                      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-3 text-xs text-black/40">
                        {meta.location && <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" />{meta.location}</span>}
                        {meta.marketPosition && <span className="font-semibold text-black/55">{meta.marketPosition}</span>}
                        {meta.ownership.map((label) => <span key={label}>{label}</span>)}
                        {meta.exclusiveFocus && <span className="text-[#144fd9] font-semibold">Democratic &amp; Progressive Only</span>}
                      </div>
                      {mode === "organization" && (entry.provider.marketplace_last_confirmed_at || entry.provider.marketplace_last_updated_at) && <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-black/45">
                        {entry.provider.marketplace_last_confirmed_at && <span>Last confirmed {new Date(entry.provider.marketplace_last_confirmed_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>}
                        {entry.provider.marketplace_last_updated_at && <span>Last updated {new Date(entry.provider.marketplace_last_updated_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>}
                      </div>}
                    </div>

                    {mode === "organization" && (trust.recommendation_count > 0 || trust.verified_count > 0) && <div className="mt-5 rounded-xl border border-[#dcebdc] bg-[#f4fbf3] p-3.5">
                      <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#315d31]">
                        {trust.recommendation_count > 0 && <span className="inline-flex items-center gap-1.5 font-semibold"><HeartHandshake className="w-3.5 h-3.5" /> {trust.recommendation_count} recommendation{trust.recommendation_count !== 1 ? "s" : ""}</span>}
                        {trust.verified_count > 0 && <span className="inline-flex items-center gap-1.5"><BadgeCheck className="w-3.5 h-3.5" /> {trust.verified_count} verified</span>}
                        {trust.repeat_relationship_count > 0 && <span className="inline-flex items-center gap-1.5"><Repeat2 className="w-3.5 h-3.5" /> {trust.repeat_relationship_count} repeat</span>}
                        {trust.reference_available_count > 0 && <span className="inline-flex items-center gap-1.5"><UserRoundCheck className="w-3.5 h-3.5" /> {trust.reference_available_count} reference{trust.reference_available_count !== 1 ? "s" : ""}</span>}
                      </div>
                      {trust.top_strength_tags?.length > 0 && <div className="flex flex-wrap gap-1.5 mt-2.5">{trust.top_strength_tags.map(tag => <span key={tag} className="rounded-full bg-white border border-[#dcebdc] px-2 py-0.5 text-[10px] text-[#315d31]">Clients mention: {tag}</span>)}</div>}
                    </div>}

                    <div className="mt-5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-black/35 mb-2">Services for hire</p>
                      <div className="space-y-3">
                        {visibleServices.map((service) => (
                          <div key={service.id} className="border border-black/[0.07] rounded-xl p-3.5 bg-[#fcfbf8]">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h3 className="text-sm font-semibold">{service.title}</h3>
                                <p className="text-[11px] text-[#144fd9] mt-0.5">{categoryMap.get(service.service_category_slug)?.name || service.service_category_slug}</p>
                              </div>
                              {service.pricing_model && <span className="text-[10px] text-black/40 shrink-0">{PRICING_LABELS[service.pricing_model] || service.pricing_model}</span>}
                            </div>
                            {service.description && <p className="text-xs text-black/50 mt-2 line-clamp-2 leading-relaxed">{service.description}</p>}
                            {serviceTags(service).length > 0 && <div className="flex flex-wrap gap-1.5 mt-2">
                              {serviceTags(service).slice(0, 4).map(slug => <span key={slug} className="rounded-full bg-[#eef3ff] text-[#144fd9] px-2 py-0.5 text-[10px]">{tagMap.get(slug)?.name || slug}</span>)}
                            </div>}
                          </div>
                        ))}
                      </div>
                      {entry.matchingServices.length > visibleServices.length && <p className="text-xs text-black/35 mt-2">+{entry.matchingServices.length - visibleServices.length} more service{entry.matchingServices.length - visibleServices.length === 1 ? "" : "s"}</p>}
                    </div>

                    <div className="mt-auto pt-6 space-y-2">
                      <div className="flex gap-2">
                        <Link to={meta.profileUrl} className="flex-1"><Button variant="outline" className="w-full rounded-full">View Provider <ChevronRight className="w-4 h-4 ml-1" /></Button></Link>
                        {mode === "organization" && confirmed && firstService?.public_contact_allowed !== false && firstService?.request_quote_enabled !== false && <Button onClick={() => setSelectedIntro({ vendor: meta.vendor, service: firstService })} className="flex-1 rounded-full bg-black text-white hover:bg-black/80"><MessageSquare className="w-4 h-4 mr-1.5" /> Request Intro</Button>}
                      </div>
                      {(mode === "organization" || mode === "technology_product") && <div className="grid grid-cols-2 gap-2">
                        <button type="button" onClick={() => toggleShortlist(entry.key)} className={`rounded-full border px-3 py-2 text-xs font-semibold transition-all ${savedToShortlist ? "border-[#315d31] bg-[#f4fbf3] text-[#315d31]" : "border-black/10 text-black/55 hover:border-black/30"}`}><Bookmark className="w-3.5 h-3.5 inline mr-1.5" />{savedToShortlist ? "Saved" : "Shortlist"}</button>
                        <button type="button" onClick={() => setCompareList((prev) => selectedForCompare ? prev.filter(id => id !== entry.key) : prev.length < 4 ? [...prev, entry.key] : prev)} className={`rounded-full border px-3 py-2 text-xs font-semibold transition-all ${selectedForCompare ? "border-[#144fd9] bg-[#eef3ff] text-[#144fd9]" : "border-black/10 text-black/55 hover:border-black/30"}`}><Scale className="w-3.5 h-3.5 inline mr-1.5" />{selectedForCompare ? "Selected" : compareList.length >= 4 ? "Limit reached" : "Compare"}</button>
                      </div>}
                    </div>
                    {!confirmed && mode === "organization" && <p className="text-xs text-black/45 mt-3">This is a basic GAIN directory listing. The provider has not yet claimed or expanded the profile, so additional information may not be available yet.</p>}
                    {meta.website && <a href={meta.website} target="_blank" rel="noopener noreferrer" className="text-xs text-black/40 hover:text-black mt-3 inline-flex items-center gap-1">Provider website <ExternalLink className="w-3 h-3" /></a>}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {(mode === "organization" || mode === "technology_product") && compareList.length > 0 && <div className="fixed bottom-5 left-1/2 z-50 w-[min(920px,calc(100vw-24px))] -translate-x-1/2 rounded-2xl border border-black/10 bg-white p-4 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="flex-1">
            <p className="text-sm font-semibold">Compare up to 4 providers</p>
            <p className="text-xs text-black/45 mt-0.5">Compare services, availability, political fit, and positive recommendation signals side by side.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" className="rounded-full" onClick={() => setCompareList([])}>Clear</Button>
            <Link to={`/marketplace/compare?mode=${mode}&ids=${compareList.join(",")}${topCategory ? `&category=${encodeURIComponent(topCategory)}` : ""}${serviceFamily ? `&service=${encodeURIComponent(serviceFamily)}` : ""}`}><Button disabled={compareList.length < 2} className="rounded-full bg-[#144fd9] text-white hover:bg-[#144fd9]/90"><Scale className="w-4 h-4 mr-1.5" /> Compare</Button></Link>
            {mode === "organization" && <Button disabled={compareList.length < 1} onClick={() => setRfpDialogOpen(true)} className="rounded-full bg-black text-white hover:bg-black/80">Request Proposals</Button>}
          </div>
        </div>
      </div>}
      <RequestIntroDialog isOpen={!!selectedIntro} onClose={() => setSelectedIntro(null)} vendor={selectedIntro?.vendor} service={selectedIntro?.service} user={user} />
      <RFPRequestDialog isOpen={rfpDialogOpen} onClose={() => setRfpDialogOpen(false)} selectedVendors={orgs.filter(org => compareList.includes(org.id))} />
    </div>
  );
}