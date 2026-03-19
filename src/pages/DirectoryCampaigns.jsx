import React, { useState, useMemo, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Search, X, Building2 } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import OrgCard from "../components/shared/OrgCard";
import FilterSidebar from "../components/directory/FilterSidebar";

const CAMPAIGN_TYPES = [
  { value: "candidate_campaign", label: "Candidate Campaign" },
  { value: "ballot_measure", label: "Ballot Measure" },
];

export default function DirectoryCampaigns() {
  useEffect(() => {
    base44.auth.isAuthenticated().then((auth) => { if (!auth) base44.auth.redirectToLogin(); });
  }, []);

  const urlParams = new URLSearchParams(window.location.search);
  const [search, setSearch] = useState(urlParams.get("q") || "");
  const [campaignType, setCampaignType] = useState("all");
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedSpecialties, setSelectedSpecialties] = useState([]);
  const [activeValues, setActiveValues] = useState([]);
  const [sortBy, setSortBy] = useState("featured");

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ["campaigns"],
    queryFn: () => base44.entities.Organization.filter({ 
      status: "approved",
      org_type: { $in: ["candidate_campaign", "ballot_measure"] }
    }, "-created_date", 300),
  });

  const availableLocations = useMemo(() => {
    const locs = new Set(orgs.filter((o) => o.primary_location).map((o) => o.primary_location));
    return Array.from(locs).sort().map((loc) => ({ value: loc, label: loc }));
  }, [orgs]);

  const availableSpecialties = useMemo(() => {
    const specs = new Set();
    orgs.forEach((o) => {
      if (o.tags) o.tags.forEach((t) => specs.add(t));
      if (o.categories) o.categories.forEach((c) => specs.add(c));
    });
    return Array.from(specs).sort().map((spec) => ({ value: spec, label: spec }));
  }, [orgs]);

  const toggleLocation = (loc) => {
    setSelectedLocations((prev) => prev.includes(loc) ? prev.filter((l) => l !== loc) : [...prev, loc]);
  };

  const toggleSpecialty = (spec) => {
    setSelectedSpecialties((prev) => prev.includes(spec) ? prev.filter((s) => s !== spec) : [...prev, spec]);
  };

  const toggleValue = (key) => {
    setActiveValues((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);
  };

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

    if (campaignType !== "all") result = result.filter((o) => o.org_type === campaignType);
    if (selectedLocations.length > 0) result = result.filter((o) => selectedLocations.includes(o.primary_location));
    if (selectedSpecialties.length > 0) {
      result = result.filter((o) =>
        selectedSpecialties.some((spec) => o.tags?.includes(spec) || o.categories?.includes(spec))
      );
    }
    if (activeValues.length > 0) result = result.filter((o) => activeValues.every((v) => o[v]));

    if (sortBy === "featured") {
      result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    } else if (sortBy === "newest") {
      result.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    } else {
      result.sort((a, b) => a.org_name?.localeCompare(b.org_name));
    }
    return result;
  }, [orgs, search, campaignType, selectedLocations, selectedSpecialties, activeValues, sortBy]);

  const activeFilters = [
    campaignType !== "all",
    selectedLocations.length > 0,
    selectedSpecialties.length > 0,
    activeValues.length > 0,
  ].filter(Boolean).length;

  const resetFilters = () => {
    setCampaignType("all");
    setSelectedLocations([]);
    setSelectedSpecialties([]);
    setActiveValues([]);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Campaigns</h1>
        <p className="text-black/50 mt-2">Candidate campaigns and ballot measures working to strengthen democracy</p>
      </div>

      {/* Search + Sort */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search campaigns..."
            className="w-full pl-11 pr-4 py-3 border border-black/10 rounded-xl text-sm focus:outline-none focus:border-black/30"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="w-4 h-4 text-black/30" />
            </button>
          )}
        </div>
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

      {/* Main Content with Sidebar */}
      <div className="flex flex-col lg:flex-row gap-6">
        <FilterSidebar
          locations={availableLocations}
          sizes={[]}
          specialties={availableSpecialties}
          selectedLocations={selectedLocations}
          selectedSizes={[]}
          selectedSpecialties={selectedSpecialties}
          verifiedOnly={false}
          onLocationChange={toggleLocation}
          onSizeChange={() => {}}
          onSpecialtyChange={toggleSpecialty}
          onVerifiedChange={() => {}}
          onReset={resetFilters}
          activeFiltersCount={activeFilters}
        />

        {/* Results */}
        <div className="flex-1">
          <p className="text-xs text-black/40 mb-4">{filtered.length} campaign{filtered.length !== 1 ? "s" : ""}</p>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="border border-black/8 rounded-2xl h-52 animate-pulse bg-black/[0.02]" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <Building2 className="w-12 h-12 text-black/10 mx-auto" />
              <p className="mt-4 text-black/40">No campaigns found matching your criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filtered.map((org) => (
                <OrgCard key={org.id} org={org} showDonate={true} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}