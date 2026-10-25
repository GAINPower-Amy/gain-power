import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BadgeCheck, Building2, Check, HeartHandshake, MapPin, Monitor, Repeat2, UserRoundCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import RFPRequestDialog from "@/components/directory/RFPRequestDialog";
import { getComparisonLenses } from "@/lib/marketplaceDecisionFramework";

const POSITION_LABELS = {
  politically_specialized: "Politically Specialized",
  politically_experienced: "Politically Experienced",
  general_market_supplier: "General-Market Supplier",
};

const AVAILABILITY_LABELS = {
  accepting: "Accepting Clients",
  limited: "Limited Availability",
  paused: "Not Currently Accepting",
  accepting_clients: "Accepting Clients",
  limited_availability: "Limited Availability",
  at_capacity: "At Capacity",
};

const SERVICE_PRICING_LABELS = {
  retainer: "Retainer",
  commission_percentage: "Commission / percentage",
  hourly: "Hourly",
  fixed_project: "Fixed project",
  subscription: "Subscription",
  usage_based: "Usage based",
  custom_proposal: "Custom proposal",
  free: "Free",
  other: "Other / custom",
};

const PRODUCT_PRICING_LABELS = {
  flat_subscription: "Flat subscription",
  per_seat: "Per seat",
  tiered_plans: "Tiered plans",
  usage_based: "Usage based",
  one_time_license: "One-time license",
  custom_quote: "Custom quote",
};

const DEPLOYMENT_LABELS = {
  cloud: "Cloud",
  on_prem: "On-premise",
  hybrid: "Hybrid",
};

const normalize = (value) => String(value || "").toLowerCase();
const unique = (items) => [...new Set(items.filter(Boolean))];
const formatList = (items, empty = "Not specified", limit = 8) => {
  const values = unique(Array.isArray(items) ? items : []);
  if (!values.length) return empty;
  return values.slice(0, limit).join(", ") + (values.length > limit ? "…" : "");
};

function inferComparisonContext(services, categories, requestedService, requestedCategory) {
  const categoryBySlug = new Map(categories.map((category) => [category.slug, category]));
  if (requestedService) {
    const family = categoryBySlug.get(requestedService);
    return {
      service: requestedService,
      category: requestedCategory || family?.parent_slug || "",
      label: family?.name || requestedService,
      inferred: false,
    };
  }

  const serviceCounts = new Map();
  for (const service of services) {
    const slug = service.service_category_slug;
    if (!slug) continue;
    serviceCounts.set(slug, (serviceCounts.get(slug) || 0) + 1);
  }
  const sharedService = [...serviceCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "";
  const sharedRecord = categoryBySlug.get(sharedService);
  const category = requestedCategory || sharedRecord?.parent_slug || (sharedRecord?.level === "marketplace_category" ? sharedService : "");

  return {
    service: sharedRecord?.level === "service_family" ? sharedService : "",
    category,
    label: sharedRecord?.name || categoryBySlug.get(category)?.name || "General marketplace comparison",
    inferred: true,
  };
}

function serviceEvidence(serviceItems, tagMap, keywords) {
  if (!keywords?.length) {
    const names = unique(serviceItems.map((service) => service.title));
    return names.length ? names.join(", ") : "Not specified";
  }

  const evidence = [];
  for (const service of serviceItems) {
    const tagSlugs = [...(service.capability_tag_slugs || []), ...(service.marketplace_tag_slugs || [])];
    const tagNames = tagSlugs.map((slug) => tagMap.get(slug)?.name || slug);
    const haystack = normalize([service.title, service.description, ...tagNames].filter(Boolean).join(" "));
    if (keywords.some((keyword) => haystack.includes(normalize(keyword)))) {
      evidence.push(service.title);
      for (const name of tagNames) {
        if (keywords.some((keyword) => normalize(name).includes(normalize(keyword)))) evidence.push(name);
      }
    }
  }
  return formatList(evidence, "Not specified", 6);
}

function productEvidence(product, serviceItems, tagMap, keywords) {
  const productTagNames = (product.marketplace_tag_slugs || []).map((slug) => tagMap.get(slug)?.name || slug);
  const productValues = [...(product.features || []), ...productTagNames];
  const serviceValues = serviceItems.flatMap((service) => [
    service.title,
    service.description,
    ...(service.capability_tag_slugs || []).map((slug) => tagMap.get(slug)?.name || slug),
    ...(service.marketplace_tag_slugs || []).map((slug) => tagMap.get(slug)?.name || slug),
  ]).filter(Boolean);

  if (!keywords?.length) return formatList([...productValues, ...serviceValues], "Not specified", 7);
  const matches = [...productValues, ...serviceValues].filter((value) => keywords.some((keyword) => normalize(value).includes(normalize(keyword))));
  return formatList(matches, "Not specified", 7);
}

export default function MarketplaceCompare() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const mode = params.get("mode") === "technology_product" ? "technology_product" : "organization";
  const ids = useMemo(() => params.get("ids")?.split(",").map(id => id.trim()).filter(Boolean).slice(0, 4) || [], [params]);
  const requestedCategory = params.get("category") || "";
  const requestedService = params.get("service") || "";
  const [rfpOpen, setRfpOpen] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ["marketplace-compare-categories"],
    queryFn: () => base44.entities.ServiceCategory.filter({ status: "active" }, "sort_order", 500),
  });

  const { data: tags = [] } = useQuery({
    queryKey: ["marketplace-compare-tags"],
    queryFn: () => base44.entities.MarketplaceTag.filter({ status: "active" }, "sort_order", 5000),
  });

  const categoryMap = useMemo(() => new Map(categories.map(c => [c.slug, c.name])), [categories]);
  const tagMap = useMemo(() => new Map(tags.map(tag => [tag.slug, tag])), [tags]);

  const { data: orgs = [], isLoading: orgLoading } = useQuery({
    queryKey: ["marketplace-compare-orgs", ids.join("|")],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMarketplaceProvidersByIds", { mode: "organization", ids });
      const byId = new Map((response?.data?.providers || []).map((item) => [item.id, item]));
      return ids.map(id => byId.get(id)).filter(Boolean);
    },
    enabled: mode === "organization" && ids.length > 0,
  });

  const { data: products = [], isLoading: productLoading } = useQuery({
    queryKey: ["marketplace-compare-products", ids.join("|")],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMarketplaceProvidersByIds", { mode: "technology_product", ids });
      const byId = new Map((response?.data?.providers || []).map((item) => [item.id, item]));
      return ids.map(id => byId.get(id)).filter(Boolean);
    },
    enabled: mode === "technology_product" && ids.length > 0,
  });

  const { data: services = [] } = useQuery({
    queryKey: ["marketplace-compare-services", mode, ids.join("|")],
    queryFn: () => mode === "organization"
      ? base44.entities.ProviderService.filter({ provider_type: "organization", provider_org_id: { $in: ids }, status: "active" }, "provider_name", 5000)
      : base44.entities.ProviderService.filter({ provider_type: "technology_product", technology_product_id: { $in: ids }, status: "active" }, "provider_name", 5000),
    enabled: ids.length > 0,
  });

  const { data: trustSignals = {} } = useQuery({
    queryKey: ["marketplace-compare-trust", ids.join("|")],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMarketplaceTrustSignals", { org_ids: ids });
      return response?.data?.signals || {};
    },
    enabled: mode === "organization" && ids.length > 0,
  });

  const serviceMap = useMemo(() => {
    const map = new Map();
    for (const id of ids) {
      map.set(id, services.filter(s => mode === "organization" ? s.provider_org_id === id : s.technology_product_id === id));
    }
    return map;
  }, [ids, services, mode]);

  const comparisonContext = useMemo(
    () => inferComparisonContext(services, categories, requestedService, requestedCategory),
    [services, categories, requestedService, requestedCategory]
  );
  const lenses = useMemo(
    () => getComparisonLenses(comparisonContext.service, comparisonContext.category),
    [comparisonContext]
  );

  const isLoading = mode === "organization" ? orgLoading : productLoading;
  const items = mode === "organization" ? orgs : products;

  if (isLoading) return <div className="max-w-6xl mx-auto px-4 py-16 text-center text-black/40">Loading comparison…</div>;

  if (items.length < 2) {
    return <div className="max-w-3xl mx-auto px-4 py-16 text-center"><h1 className="text-2xl font-bold">Choose at least two {mode === "organization" ? "providers" : "products"} to compare.</h1><Link to={`/democracydirectories/marketplace?mode=${mode}`}><Button className="mt-5 rounded-full">Back to Marketplace</Button></Link></div>;
  }

  const renderLens = (item, criterion) => {
    const serviceItems = serviceMap.get(item.id) || [];
    if (criterion.kind === "availability") {
      const statuses = unique(serviceItems.map((service) => AVAILABILITY_LABELS[service.availability_status]).filter(Boolean));
      return statuses.length ? statuses.join(" · ") : AVAILABILITY_LABELS[item.availability_status] || "Not specified";
    }
    if (criterion.kind === "geography") {
      if (mode === "organization") return formatList([item.primary_location, ...(item.states_served || []), ...(item.geography_regions || [])], item.remote_only ? "Remote" : "Not specified");
      return "Not specified";
    }
    if (criterion.kind === "service_pricing") {
      const values = serviceItems.map((service) => {
        const label = SERVICE_PRICING_LABELS[service.pricing_model] || service.pricing_model;
        const price = Number.isFinite(service.starting_price) ? `$${service.starting_price.toLocaleString()}${service.price_unit || ""}` : "";
        return [label, price].filter(Boolean).join(" · ");
      });
      return formatList(values, "Not specified", 5);
    }
    if (criterion.kind === "integrations") return mode === "technology_product" ? formatList(item.integrations, "Not specified", 10) : serviceEvidence(serviceItems, tagMap, ["integration", "api"]);
    if (criterion.kind === "product_pricing") {
      if (mode !== "technology_product") return "Not specified";
      const models = (item.pricing_models || []).map((value) => PRODUCT_PRICING_LABELS[value] || value);
      const start = item.pricing_transparent && Number.isFinite(item.pricing_starting_at) ? `$${item.pricing_starting_at.toLocaleString()}${item.pricing_unit || ""}` : "";
      return [formatList(models, "", 5), start, item.pricing_summary].filter(Boolean).join(" · ") || "Not specified";
    }
    if (criterion.kind === "contract") {
      if (mode !== "technology_product") return "Not specified";
      return [item.requires_annual_contract ? "Annual contract required" : "Annual contract not indicated", item.minimum_commitment].filter(Boolean).join(" · ");
    }
    if (criterion.kind === "deployment") return mode === "technology_product" ? DEPLOYMENT_LABELS[item.deployment_type] || "Not specified" : "Not specified";
    if (criterion.kind === "trial_demo") {
      if (mode !== "technology_product") return "Not specified";
      return [item.free_trial_available ? "Free trial available" : null, item.demo_available ? "Demo available" : null].filter(Boolean).join(" · ") || "Not listed";
    }
    return mode === "technology_product"
      ? productEvidence(item, serviceItems, tagMap, criterion.keywords)
      : serviceEvidence(serviceItems, tagMap, criterion.keywords);
  };

  const contextRows = lenses.map((criterion) => [criterion.label, (item) => renderLens(item, criterion)]);

  const organizationRows = [
    ...contextRows,
    ["Political fit", (org) => POSITION_LABELS[org.provider_market_position] || "Not specified"],
    ["Democratic / progressive only", (org) => org.progressive_clients_only ? <Check className="w-4 h-4 inline" /> : "Not specified"],
    ["Ownership", (org) => [org.women_owned && "Women-Owned", org.black_owned && "Black-Owned", org.latino_owned && "Latino-Owned", org.aapi_owned && "AAPI-Owned", org.lgbtq_owned && "LGBTQ+-Owned", org.veteran_owned && "Veteran-Owned"].filter(Boolean).join(" · ") || "Not specified"],
    ["Member recommendations", (org) => trustSignals[org.id]?.recommendation_count || 0],
    ["Verified client experiences", (org) => trustSignals[org.id]?.verified_count || 0],
    ["Repeat relationships", (org) => trustSignals[org.id]?.repeat_relationship_count || 0],
    ["References available", (org) => trustSignals[org.id]?.reference_available_count || 0],
    ["Client recommendation themes", (org) => trustSignals[org.id]?.top_strength_tags?.length ? trustSignals[org.id].top_strength_tags.join(", ") : "Not yet available"],
  ];

  const technologyRows = [
    ...contextRows,
    ["Category", (product) => categoryMap.get(product.category) || product.category?.replace(/[-_]/g, " ") || "Not specified"],
    ["Key features", (product) => formatList(product.features, "No features listed", 10)],
    ["Marketplace capabilities", (product) => {
      const serviceItems = serviceMap.get(product.id) || [];
      const names = unique(serviceItems.map(s => categoryMap.get(s.service_category_slug) || s.title).filter(Boolean));
      return formatList(names, "No additional capabilities listed");
    }],
  ];

  const rows = mode === "organization" ? organizationRows : technologyRows;
  const backParams = new URLSearchParams({ mode });
  if (comparisonContext.category) backParams.set("category", comparisonContext.category);
  if (comparisonContext.service) backParams.set("service", comparisonContext.service);

  return (
    <div className="min-h-screen bg-[#f7f4ef]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <Link to={`/democracydirectories/marketplace?${backParams.toString()}`} className="inline-flex items-center gap-2 text-sm text-black/50 hover:text-black"><ArrowLeft className="w-4 h-4" /> Back to Marketplace</Link>
        <div className="mt-5 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#144fd9]">GAIN Marketplace · Context-aware comparison</p>
            <h1 className="text-3xl md:text-5xl font-black mt-2">Compare {comparisonContext.label}</h1>
            <p className="text-black/50 mt-2 max-w-3xl">{mode === "organization" ? "The rows below adapt to the work being compared and use only services, controlled tags, provider facts and member-submitted professional experience already in GAIN. Missing information is neutral and stays marked as not specified; this comparison is not a GAIN endorsement or quality score." : "The rows below adapt to the product category and use only product facts, integrations, controlled tags and marketplace capabilities already in GAIN. Missing information stays marked as not specified."}</p>
            {comparisonContext.inferred && <p className="mt-2 text-xs text-black/35">Comparison lens inferred from the selected providers' shared marketplace services.</p>}
          </div>
          {mode === "organization" && <Button onClick={() => setRfpOpen(true)} className="rounded-full bg-black text-white hover:bg-black/80">Request proposals from selected providers</Button>}
        </div>

        <div className="mt-6 rounded-2xl border border-[#d8e3ff] bg-[#eef3ff] p-4">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#144fd9]">Decision lens</p>
          <div className="mt-2 flex flex-wrap gap-2">{lenses.map((criterion) => <span key={criterion.label} className="rounded-full bg-white border border-[#d8e3ff] px-3 py-1.5 text-xs font-semibold text-[#123b9f]">{criterion.label}</span>)}</div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-[#ded8cf] bg-white shadow-sm">
          <table className="w-full min-w-[900px] border-collapse">
            <thead>
              <tr>
                <th className="w-48 p-4 text-left text-xs uppercase tracking-wider text-black/40 border-b border-r border-black/5">Compare</th>
                {items.map(item => {
                  const isOrg = mode === "organization";
                  const name = isOrg ? item.org_name : item.name;
                  const logo = item.logo;
                  const profileUrl = isOrg ? `/org/${item.slug || item.id}` : `/TechnologyProductDetail?id=${item.id}`;
                  return <th key={item.id} className="min-w-[220px] p-5 text-left align-top border-b border-r last:border-r-0 border-black/5">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-xl border bg-white overflow-hidden flex items-center justify-center shrink-0">{logo ? <img src={logo} alt="" className="w-full h-full object-cover"/> : isOrg ? <Building2 className="w-5 h-5 text-black/20"/> : <Monitor className="w-5 h-5 text-black/20"/>}</div>
                      <div>
                        <Link to={profileUrl} className="font-bold text-lg hover:underline">{name}</Link>
                        {isOrg && item.primary_location && <p className="text-xs text-black/45 mt-1 inline-flex items-center gap-1"><MapPin className="w-3 h-3"/>{item.primary_location}</p>}
                        {!isOrg && item.vendor_name && <p className="text-xs text-black/45 mt-1">by {item.vendor_name}</p>}
                      </div>
                    </div>
                    {isOrg && trustSignals[item.id]?.recommendation_count > 0 && <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-green-800"><span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1"><HeartHandshake className="w-3 h-3"/>{trustSignals[item.id].recommendation_count} member recs</span>{trustSignals[item.id].verified_count > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1"><BadgeCheck className="w-3 h-3"/>{trustSignals[item.id].verified_count} verified</span>}{trustSignals[item.id].repeat_relationship_count > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1"><Repeat2 className="w-3 h-3"/>{trustSignals[item.id].repeat_relationship_count} repeat</span>}{trustSignals[item.id].reference_available_count > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1"><UserRoundCheck className="w-3 h-3"/>{trustSignals[item.id].reference_available_count} refs</span>}</div>}
                  </th>;
                })}
              </tr>
            </thead>
            <tbody>{rows.map(([label, render]) => <tr key={label}><th className="p-4 text-left align-top text-sm font-semibold text-black/55 bg-[#fbf8f3] border-r border-b border-black/5">{label}</th>{items.map(item => <td key={item.id} className="p-4 align-top text-sm text-black/70 border-r last:border-r-0 border-b border-black/5">{render(item)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </div>
      {mode === "organization" && <RFPRequestDialog isOpen={rfpOpen} onClose={() => setRfpOpen(false)} selectedVendors={orgs} />}
    </div>
  );
}