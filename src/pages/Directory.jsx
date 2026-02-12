import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import OrgCard from "../components/shared/OrgCard";

const ORG_TYPES = [
  { value: "political_consulting", label: "Political Consulting" },
  { value: "tech_data_vendor", label: "Tech / Data" },
  { value: "creative_media_vendor", label: "Creative / Media" },
  { value: "legal_compliance_accounting", label: "Legal / Compliance" },
  { value: "fundraising_vendor", label: "Fundraising" },
  { value: "field_organizing_vendor", label: "Field / Organizing" },
  { value: "training_coaching", label: "Training / Coaching" },
  { value: "nonprofit_advocacy", label: "Nonprofit / Advocacy" },
  { value: "other", label: "Other" },
];

export default function Directory() {
  const urlParams = new URLSearchParams(window.location.search);
  const [search, setSearch] = useState(urlParams.get("q") || "");
  const [orgType, setOrgType] = useState("all");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [womenOwned, setWomenOwned] = useState(false);
  const [bipocOwned, setBipocOwned] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState("featured");

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ["directory-orgs"],
    queryFn: () => base44.entities.Organization.filter({ status: "approved" }, "-created_date", 200),
  });

  const filtered = useMemo(() => {
    let result = [...orgs];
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
    if (remoteOnly) result = result.filter((o) => o.remote_only);
    if (verifiedOnly) result = result.filter((o) => o.is_verified);
    if (womenOwned) result = result.filter((o) => o.women_owned);
    if (bipocOwned) result = result.filter((o) => o.bipoc_owned);

    if (sortBy === "featured") {
      result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    } else if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    } else {
      result.sort((a, b) => a.org_name.localeCompare(b.org_name));
    }
    return result;
  }, [orgs, search, orgType, remoteOnly, verifiedOnly, womenOwned, bipocOwned, sortBy]);

  const activeFilters = [orgType !== "all", remoteOnly, verifiedOnly, womenOwned, bipocOwned].filter(Boolean).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Directory</h1>
        <p className="text-black/50 mt-2">Organizations serving Democratic and progressive campaigns and causes</p>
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
        <div className="border border-black/10 rounded-xl p-5 mb-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-black/50 uppercase tracking-wider">Organization Type</label>
            <Select value={orgType} onValueChange={setOrgType}>
              <SelectTrigger className="mt-2 rounded-lg border-black/10">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {ORG_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={remoteOnly} onCheckedChange={setRemoteOnly} /> Remote Only
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={verifiedOnly} onCheckedChange={setVerifiedOnly} /> Verified
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={womenOwned} onCheckedChange={setWomenOwned} /> Women-Owned
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={bipocOwned} onCheckedChange={setBipocOwned} /> BIPOC-Owned
            </label>
          </div>
        </div>
      )}

      {/* Results */}
      <p className="text-xs text-black/40 mb-4">{filtered.length} organization{filtered.length !== 1 ? "s" : ""}</p>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="border border-black/8 rounded-2xl h-52 animate-pulse bg-black/[0.02]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <Building2 className="w-12 h-12 text-black/10 mx-auto" />
          <p className="mt-4 text-black/40">No organizations found matching your criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((org) => (
            <OrgCard key={org.id} org={org} />
          ))}
        </div>
      )}
    </div>
  );
}