import React, { useState, useMemo, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Search, SlidersHorizontal, X, Building2, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import OrgCard from "../components/shared/OrgCard";

// Vendor/services types (consultants, firms, freelancers)
const VENDOR_TYPES = [
  { value: "political_consulting", label: "Political Consulting" },
  { value: "tech_data_vendor", label: "Tech / Data" },
  { value: "creative_media_vendor", label: "Creative / Media" },
  { value: "legal_compliance_accounting", label: "Legal / Compliance" },
  { value: "fundraising_vendor", label: "Fundraising" },
  { value: "field_organizing_vendor", label: "Field / Organizing" },
  { value: "training_coaching", label: "Training / Coaching" },
  { value: "other", label: "Other" },
];

// Organization/cause types (nonprofits, campaigns, committees)
const ORG_CAUSE_TYPES = [
  { value: "nonprofit_advocacy", label: "Nonprofit / Advocacy" },
  { value: "candidate_campaign", label: "Candidate Campaign" },
  { value: "party_committee", label: "Party Committee" },
  { value: "pac_super_pac", label: "PAC / Super PAC" },
  { value: "voter_education_registration", label: "Voter Education & Registration" },
];

const VENDOR_TYPE_KEYS = new Set(VENDOR_TYPES.map((t) => t.value));
const ORG_CAUSE_TYPE_KEYS = new Set(ORG_CAUSE_TYPES.map((t) => t.value));

const SERVICES = [
  "Advertising Tools",
  "AI",
  "Art/Illustration",
  "Canvassing",
  "Coaching/Coach",
  "Combatting Disinformation",
  "Communications Strategy and Promotion",
  "Compliance",
  "Consulting & Strategy",
  "Content Creator",
  "Data Analytics/Targeting/Modeling",
  "Democracy Building",
  "Digital - Advertising & Targeting",
  "Digital - Data",
  "Digital - General Services",
  "Digital Advertising",
  "Digital App or Tool",
  "Digital Buying",
  "Digital Fundraising",
  "Digital Organizing",
  "Direct Mail Fundraising",
  "Direct Mail Persuasion",
  "Direct Mail",
  "Diversity, Equity, and Inclusion",
  "Email Acquisition",
  "Event Management & Advance",
  "Executive Search & Staffing",
  "Field",
  "Field/Canvassing/Signature Gathering",
  "Fundraising",
  "Fundraising - Major Donor",
  "Fundraising - PAC",
  "General Consulting",
  "Government Relations/Lobbying",
  "Grant Writer",
  "Graphic Design",
  "Influencer",
  "Influencer Agencies",
  "International Campaigns / Advocacy",
  "IT-Security",
  "Lawyers/Legal",
  "Legal",
  "Media Buying",
  "Memes",
  "Merchandise & Printing",
  "Messaging & Paid Media",
  "Miscellaneous",
  "News/Newsletter/Media",
  "Operations",
  "Organizational Management",
  "Other Job Board",
  "Paid Phone",
  "Photographers",
  "Podcast",
  "Political Management",
  "Polling",
  "Printing & Political Branding",
  "Public Affairs & Advocacy",
  "Public Relations",
  "Relational Organizing",
  "Research",
  "Research & Polling",
  "Signature Gathering",
  "Social Media Listening",
  "Social Media Management",
  "Technology",
  "Telephone & SMS",
  "Texting",
  "Training/Trainer",
  "Union Printer",
  "Video & Audio Creative Services",
  "Videographer",
  "Web Coder/Engineer",
  "Writer (email/speech/copy/mail)",
];

const VALUES_FILTERS = [
  { key: "values_pro_democracy", label: "Pro-Democracy" },
  { key: "values_reproductive_freedom", label: "Reproductive Freedom" },
  { key: "values_union_friendly", label: "Union-Friendly" },
  { key: "values_climate_action", label: "Climate Action" },
  { key: "values_racial_justice", label: "Racial Justice" },
  { key: "values_gender_equity", label: "Gender Equity" },
];

export default function Directory() {
  const navigate = useNavigate();

  useEffect(() => {
    base44.auth.isAuthenticated().then((auth) => { if (!auth) base44.auth.redirectToLogin(); });
  }, []);

  const urlParams = new URLSearchParams(window.location.search);
  const [tab, setTab] = useState("vendors"); // "vendors" | "orgs"
  const [search, setSearch] = useState(urlParams.get("q") || "");
  const [orgType, setOrgType] = useState("all");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [womenOwned, setWomenOwned] = useState(false);
  const [bipocOwned, setBipocOwned] = useState(false);
  const [locationFilter, setLocationFilter] = useState("");
  const [activeValues, setActiveValues] = useState([]); // array of value keys
  const [activeService, setActiveService] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState("featured");
  const [compareList, setCompareList] = useState([]);

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ["directory-orgs"],
    queryFn: () => base44.entities.Organization.filter({ status: "approved" }, "-created_date", 300),
  });

  // Split orgs into vendors vs org/causes
  const vendorOrgs = useMemo(() => orgs.filter((o) => VENDOR_TYPE_KEYS.has(o.org_type) || (!VENDOR_TYPE_KEYS.has(o.org_type) && !ORG_CAUSE_TYPE_KEYS.has(o.org_type) && o.org_type !== undefined)), [orgs]);
  const causeOrgs = useMemo(() => orgs.filter((o) => ORG_CAUSE_TYPE_KEYS.has(o.org_type)), [orgs]);

  const sourceList = tab === "vendors" ? vendorOrgs : causeOrgs;
  const typeOptions = tab === "vendors" ? VENDOR_TYPES : ORG_CAUSE_TYPES;

  const toggleValue = (key) => {
    setActiveValues((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);
  };

  const filtered = useMemo(() => {
    let result = [...sourceList];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (o) =>
          o.org_name?.toLowerCase().includes(q) ||
          o.tagline?.toLowerCase().includes(q) ||
          o.tags?.some((t) => t.toLowerCase().includes(q)) ||
          o.categories?.some((c) => c.toLowerCase().includes(q)) ||
          o.primary_location?.toLowerCase().includes(q)
      );
    }
    if (orgType !== "all") result = result.filter((o) => o.org_type === orgType);
    if (locationFilter.trim()) {
      const loc = locationFilter.toLowerCase();
      result = result.filter((o) => o.primary_location?.toLowerCase().includes(loc));
    }
    if (remoteOnly) result = result.filter((o) => o.remote_only);
    if (verifiedOnly) result = result.filter((o) => o.is_verified);
    if (womenOwned) result = result.filter((o) => o.women_owned);
    if (bipocOwned) result = result.filter((o) => o.bipoc_owned);
    if (activeValues.length > 0) {
      result = result.filter((o) => activeValues.every((v) => o[v]));
    }
    if (activeService) {
      const svc = activeService.toLowerCase();
      result = result.filter(
        (o) =>
          o.tags?.some((t) => t.toLowerCase().includes(svc)) ||
          o.categories?.some((c) => c.toLowerCase().includes(svc))
      );
    }

    if (sortBy === "featured") {
      result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    } else if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    } else {
      result.sort((a, b) => a.org_name?.localeCompare(b.org_name));
    }
    return result;
  }, [sourceList, search, orgType, locationFilter, remoteOnly, verifiedOnly, womenOwned, bipocOwned, activeValues, sortBy]);

  const activeFilters = [orgType !== "all", remoteOnly, verifiedOnly, womenOwned, bipocOwned, locationFilter.trim() !== "", activeValues.length > 0, activeService !== ""].filter(Boolean).length;

  const resetFilters = () => {
    setOrgType("all");
    setRemoteOnly(false);
    setVerifiedOnly(false);
    setWomenOwned(false);
    setBipocOwned(false);
    setLocationFilter("");
    setActiveValues([]);
    setActiveService("");
  };

  const toggleCompare = (orgId) => {
    setCompareList((prev) =>
      prev.includes(orgId) ? prev.filter((id) => id !== orgId) : [...prev, orgId]
    );
  };

  const goToCompare = () => {
    navigate(createPageUrl("ConsultantCompare") + `?ids=${compareList.join(",")}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Democracy Directory</h1>
        <p className="text-black/50 mt-2">Organizations serving Democratic and progressive campaigns and causes</p>
      </div>

      {/* Tab Toggle */}
      <div className="flex gap-1 bg-black/[0.04] rounded-xl p-1 mb-6 w-fit">
        <button
          onClick={() => { setTab("vendors"); setOrgType("all"); }}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${tab === "vendors" ? "bg-white shadow text-black" : "text-black/50 hover:text-black"}`}
        >
          Consultants & Vendors
        </button>
        <button
          onClick={() => { setTab("orgs"); setOrgType("all"); }}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${tab === "orgs" ? "bg-white shadow text-black" : "text-black/50 hover:text-black"}`}
        >
          Orgs & Causes
        </button>
      </div>

      {/* Search + Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, service, location..."
            className="w-full pl-11 pr-4 py-3 border border-black/10 rounded-xl text-sm focus:outline-none focus:border-black/30"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="w-4 h-4 text-black/30" />
            </button>
          )}
        </div>
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className="rounded-xl border-black/10 flex items-center gap-2"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {activeFilters > 0 && (
            <span className="bg-black text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center">
              {activeFilters}
            </span>
          )}
        </Button>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-40 rounded-xl border-black/10">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="featured">Featured First</SelectItem>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="name">Name A-Z</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="border border-black/10 rounded-xl p-5 mb-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="text-xs font-semibold text-black/50 uppercase tracking-wider">
                {tab === "vendors" ? "Vendor Type" : "Organization Type"}
              </label>
              <Select value={orgType} onValueChange={setOrgType}>
                <SelectTrigger className="mt-2 rounded-lg border-black/10">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {typeOptions.map((t) => (
                    <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold text-black/50 uppercase tracking-wider">Location</label>
              <input
                type="text"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                placeholder="e.g. New York, Texas, National..."
                className="mt-2 w-full px-3 py-2 border border-black/10 rounded-lg text-sm focus:outline-none focus:border-black/30"
              />
            </div>
          </div>

          {tab === "vendors" && <div>
            <label className="text-xs font-semibold text-black/50 uppercase tracking-wider block mb-2">Services Offered</label>
            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-1">
              {SERVICES.map((svc) => (
                <button
                  key={svc}
                  onClick={() => setActiveService(activeService === svc ? "" : svc)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    activeService === svc
                      ? "bg-black text-white border-black"
                      : "bg-white text-black/60 border-black/15 hover:border-black/30"
                  }`}
                >
                  {svc}
                </button>
              ))}
            </div>
          </div>}

          {tab === "orgs" && (
            <div>
              <label className="text-xs font-semibold text-black/50 uppercase tracking-wider block mb-2">Values Alignment</label>
              <div className="flex flex-wrap gap-2">
                {VALUES_FILTERS.map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => toggleValue(key)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      activeValues.includes(key)
                        ? "bg-black text-white border-black"
                        : "bg-white text-black/60 border-black/15 hover:border-black/30"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-6 border-t border-black/5 pt-4">
            {tab === "vendors" && (
              <>
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox checked={remoteOnly} onCheckedChange={setRemoteOnly} /> Remote Only
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox checked={womenOwned} onCheckedChange={setWomenOwned} /> Women-Owned
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox checked={bipocOwned} onCheckedChange={setBipocOwned} /> BIPOC-Owned
                </label>
              </>
            )}
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={verifiedOnly} onCheckedChange={setVerifiedOnly} /> Verified
            </label>
            {activeFilters > 0 && (
              <button onClick={resetFilters} className="text-sm text-red-500 hover:text-red-700 ml-auto">
                Clear all filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* Compare Bar */}
      {tab === "vendors" && compareList.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
          <div className="bg-black text-white rounded-2xl shadow-2xl px-6 py-4 flex items-center gap-4">
            <Scale className="w-5 h-5" />
            <span className="font-semibold">
              {compareList.length} consultant{compareList.length !== 1 ? "s" : ""} selected
            </span>
            <Button
              onClick={goToCompare}
              disabled={compareList.length < 2}
              className="bg-white text-black hover:bg-white/90"
            >
              Compare Now
            </Button>
            <button
              onClick={() => setCompareList([])}
              className="p-1.5 hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Results */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-black/40">{filtered.length} {tab === "vendors" ? "vendor" : "organization"}{filtered.length !== 1 ? "s" : ""}</p>
        {tab === "vendors" && compareList.length > 0 && (
          <p className="text-xs text-[#144fd9] font-medium">
            {compareList.length} selected for comparison
          </p>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="border border-black/8 rounded-2xl h-52 animate-pulse bg-black/[0.02]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <Building2 className="w-12 h-12 text-black/10 mx-auto" />
          <p className="mt-4 text-black/40">No {tab === "vendors" ? "vendors" : "organizations"} found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((org) => (
            <div key={org.id} className="relative">
              {tab === "vendors" && (
                <div className="absolute top-3 left-3 z-10">
                  <Checkbox
                    checked={compareList.includes(org.id)}
                    onCheckedChange={() => toggleCompare(org.id)}
                    className="bg-white border-2 border-black/20 data-[state=checked]:bg-[#144fd9] data-[state=checked]:border-[#144fd9]"
                  />
                </div>
              )}
              <OrgCard org={org} showDonate={ORG_CAUSE_TYPE_KEYS.has(org.org_type)} onTagClick={(tag) => setSearch(tag)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}