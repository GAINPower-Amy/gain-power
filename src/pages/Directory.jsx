import React, { useState, useMemo, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Search, X, Building2, Scale, Map as MapIcon, List, Lock, Flame } from "lucide-react";
import DirectoryMap from "../components/directory/DirectoryMap";
import DirectoryAdminHeatmap from "../components/directory/DirectoryAdminHeatmap";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import DirectoryOrgCard from "../components/directory/DirectoryOrgCard";
import FilterSidebar from "../components/directory/FilterSidebar";
import AdBanner from "../components/shared/AdBanner";
import RFPRequestDialog from "../components/directory/RFPRequestDialog";
import { publicList } from "@/lib/publicContent";
import { orgCompletenessScore } from "@/utils/orgCompletion";

// Vendor/services types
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

// Organization/cause types
const ORG_CAUSE_TYPES = [
  { value: "nonprofit_advocacy", label: "Nonprofit / Advocacy" },
  { value: "candidate_campaign", label: "Candidate Campaign" },
  { value: "party_committee", label: "Party Committee" },
  { value: "pac_super_pac", label: "PAC / Super PAC" },
  { value: "voter_education_registration", label: "Voter Education & Registration" },
  { value: "labor_union", label: "Labor Union" },
];

const VENDOR_TYPE_KEYS = new Set(VENDOR_TYPES.map((t) => t.value));
const ORG_CAUSE_TYPE_KEYS = new Set(ORG_CAUSE_TYPES.map((t) => t.value));

export default function Directory() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const urlParams = new URLSearchParams(window.location.search);
  const [tab, setTab] = useState("vendors");
  const [viewMode, setViewMode] = useState("list"); // 'list' or 'map'
  const [search, setSearch] = useState(urlParams.get("q") || "");
  const [orgType, setOrgType] = useState("all");
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedSpecialties, setSelectedSpecialties] = useState([]);
  const [selectedIssueFocus, setSelectedIssueFocus] = useState([]);
  const [selectedLegalStructures, setSelectedLegalStructures] = useState([]);
  const [selectedGeographyScopes, setSelectedGeographyScopes] = useState([]);
  const [selectedStates, setSelectedStates] = useState([]);
  const [selectedTactics, setSelectedTactics] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [womenOwned, setWomenOwned] = useState(false);
  const [bipocOwned, setBipocOwned] = useState(false);
  const [unionizedWorkforce, setUnionizedWorkforce] = useState(false);
  const [activeValues, setActiveValues] = useState([]);
  const [sortBy, setSortBy] = useState("featured");

  const [selectedTargetConstituencies, setSelectedTargetConstituencies] = useState([]);
  const [selectedProgramTacticFocus, setSelectedProgramTacticFocus] = useState([]);
  const [selectedGeographyRegions, setSelectedGeographyRegions] = useState([]);
  const [selectedOrgValues, setSelectedOrgValues] = useState([]);
  const [selectedTrainingFocus, setSelectedTrainingFocus] = useState([]);
  const [selectedLanguagesServed, setSelectedLanguagesServed] = useState([]);
  const [selectedHiringStatuses, setSelectedHiringStatuses] = useState([]);
  const [selectedBudgetScales, setSelectedBudgetScales] = useState([]);
  const [selectedTeamSizes, setSelectedTeamSizes] = useState([]);
  const [selectedOrgTypes, setSelectedOrgTypes] = useState([]);
  
  const [endorsesCandidates, setEndorsesCandidates] = useState(false);
  const [donatesToCandidates, setDonatesToCandidates] = useState(false);
  const [makesIndependentExpenditures, setMakesIndependentExpenditures] = useState(false);
  const [offersFellowships, setOffersFellowships] = useState(false);
  const [offersGrants, setOffersGrants] = useState(false);

  const toggleTargetConstituency = (val) => setSelectedTargetConstituencies((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]);
  const toggleProgramTacticFocus = (val) => setSelectedProgramTacticFocus((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]);
  const toggleGeographyRegion = (val) => setSelectedGeographyRegions((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]);
  const toggleOrgValue = (val) => setSelectedOrgValues((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]);
  const toggleTrainingFocus = (val) => setSelectedTrainingFocus((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]);
  const toggleLanguageServed = (val) => setSelectedLanguagesServed((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]);
  const toggleHiringStatus = (val) => setSelectedHiringStatuses((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]);
  const toggleBudgetScale = (val) => setSelectedBudgetScales((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]);
  const toggleTeamSize = (val) => setSelectedTeamSizes((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]);
  const toggleOrgType = (val) => setSelectedOrgTypes((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]);
  const [compareList, setCompareList] = useState([]);
  const [rfpDialogOpen, setRfpDialogOpen] = useState(false);

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ["directory-orgs"],
    queryFn: () => publicList("Organization", { status: "approved" }, "-created_date", 300),
  });

  const { data: publishedJobs = [] } = useQuery({
    queryKey: ["directory-published-jobs"],
    queryFn: () => publicList("Job", { status: "published" }, "-published_at", 500),
  });

  const { data: activeProviderServices = [] } = useQuery({
    queryKey: ["directory-provider-services"],
    queryFn: () => base44.entities.ProviderService.filter({ status: "active" }, "-featured", 500),
  });

  const jobCounts = useMemo(() => publishedJobs.reduce((acc, job) => {
    if (job.org_id) acc[job.org_id] = (acc[job.org_id] || 0) + 1;
    return acc;
  }, {}), [publishedJobs]);

  const serviceCounts = useMemo(() => activeProviderServices.reduce((acc, service) => {
    if (service.provider_org_id) acc[service.provider_org_id] = (acc[service.provider_org_id] || 0) + 1;
    return acc;
  }, {}), [activeProviderServices]);

  // Split orgs into vendors vs org/causes
  const vendorOrgs = useMemo(() => orgs.filter((o) => VENDOR_TYPE_KEYS.has(o.org_type) || (!VENDOR_TYPE_KEYS.has(o.org_type) && !ORG_CAUSE_TYPE_KEYS.has(o.org_type))), [orgs]);
  const causeOrgs = useMemo(() => orgs.filter((o) => ORG_CAUSE_TYPE_KEYS.has(o.org_type)), [orgs]);

  const sourceList = tab === "vendors" ? vendorOrgs : causeOrgs;

  // Extract available locations and specialties
  const availableLocations = useMemo(() => {
    const locs = new Set(sourceList.filter((o) => o.primary_location).map((o) => o.primary_location));
    return Array.from(locs).sort().map((loc) => ({ value: loc, label: loc }));
  }, [sourceList]);

  const availableSpecialties = useMemo(() => {
    const specs = new Set();
    sourceList.forEach((o) => {
      if (Array.isArray(o.tags)) o.tags.forEach((t) => specs.add(t));
      if (Array.isArray(o.categories)) o.categories.forEach((c) => specs.add(c));
    });
    return Array.from(specs).sort().map((spec) => ({ value: spec, label: spec }));
  }, [sourceList]);

  const availableIssueFocus = useMemo(() => {
    const issues = new Set();
    sourceList.forEach((o) => {
      if (Array.isArray(o.issue_focus)) o.issue_focus.forEach((i) => issues.add(i));
    });
    return Array.from(issues).sort().map((issue) => ({ value: issue, label: issue.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) }));
  }, [sourceList]);

  const availableTactics = useMemo(() => {
    const tacticsSet = new Set();
    sourceList.forEach((o) => {
      if (Array.isArray(o.program_tactic_focus)) o.program_tactic_focus.forEach((t) => tacticsSet.add(t));
    });
    return Array.from(tacticsSet).sort().map((tactic) => ({ value: tactic, label: tactic.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) }));
  }, [sourceList]);

  const availableLegalStructures = useMemo(() => {
    const structures = new Set();
    sourceList.forEach((o) => {
      if (o.legal_structure) structures.add(o.legal_structure);
    });
    return Array.from(structures).sort().map((struct) => ({ value: struct, label: struct.toUpperCase() }));
  }, [sourceList]);

  const availableGeographyScopes = useMemo(() => {
    const scopes = new Set();
    sourceList.forEach((o) => {
      if (o.geography_scope) scopes.add(o.geography_scope);
    });
    return Array.from(scopes).sort().map((scope) => ({ value: scope, label: scope.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) }));
  }, [sourceList]);

  const availableStates = useMemo(() => {
    const statesSet = new Set();
    sourceList.forEach((o) => {
      if (Array.isArray(o.states_served)) o.states_served.forEach((s) => statesSet.add(s));
    });
    return Array.from(statesSet).sort().map((state) => ({ value: state, label: state }));
  }, [sourceList]);

  const getOptions = (key, isArray = true) => {
    const items = new Set();
    sourceList.forEach((o) => {
      if (isArray && Array.isArray(o[key])) o[key].forEach((i) => items.add(i));
      else if (!isArray && o[key]) items.add(o[key]);
    });
    return Array.from(items).sort().map((item) => ({ value: item, label: item.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) }));
  };

  const availableTargetConstituencies = useMemo(() => getOptions("target_constituencies"), [sourceList]);
  const availableProgramTacticFocus = useMemo(() => getOptions("program_tactic_focus"), [sourceList]);
  const availableGeographyRegions = useMemo(() => getOptions("geography_regions"), [sourceList]);
  const availableOrgValues = useMemo(() => getOptions("org_values"), [sourceList]);
  const availableTrainingFocus = useMemo(() => getOptions("training_focus"), [sourceList]);
  const availableLanguagesServed = useMemo(() => getOptions("languages_served"), [sourceList]);
  const availableHiringStatuses = useMemo(() => getOptions("hiring_status", false), [sourceList]);
  const availableBudgetScales = useMemo(() => getOptions("budget_scale", false), [sourceList]);
  const availableTeamSizes = useMemo(() => getOptions("team_size", false), [sourceList]);
  const availableOrgTypes = useMemo(() => getOptions("org_type", false), [sourceList]);

  const toggleLocation = (loc) => {
    setSelectedLocations((prev) => prev.includes(loc) ? prev.filter((l) => l !== loc) : [...prev, loc]);
  };

  const toggleSpecialty = (spec) => {
    setSelectedSpecialties((prev) => prev.includes(spec) ? prev.filter((s) => s !== spec) : [...prev, spec]);
  };

  const toggleSize = (size) => {
    setSelectedSizes((prev) => prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]);
  };

  const toggleIssueFocus = (issue) => {
    setSelectedIssueFocus((prev) => prev.includes(issue) ? prev.filter((i) => i !== issue) : [...prev, issue]);
  };

  const toggleTactic = (tactic) => {
    setSelectedTactics((prev) => prev.includes(tactic) ? prev.filter((t) => t !== tactic) : [...prev, tactic]);
  };

  const toggleLegalStructure = (struct) => {
    setSelectedLegalStructures((prev) => prev.includes(struct) ? prev.filter((s) => s !== struct) : [...prev, struct]);
  };

  const toggleGeographyScope = (scope) => {
    setSelectedGeographyScopes((prev) => prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]);
  };

  const toggleState = (state) => {
    setSelectedStates((prev) => prev.includes(state) ? prev.filter((s) => s !== state) : [...prev, state]);
  };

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
          (Array.isArray(o.tags) && o.tags.some((t) => t.toLowerCase().includes(q))) ||
          (Array.isArray(o.categories) && o.categories.some((c) => c.toLowerCase().includes(q))) ||
          o.primary_location?.toLowerCase().includes(q)
      );
    }

    if (orgType !== "all") result = result.filter((o) => o.org_type === orgType);
    if (selectedLocations.length > 0) result = result.filter((o) => selectedLocations.includes(o.primary_location));
    if (selectedSpecialties.length > 0) {
      result = result.filter((o) =>
        selectedSpecialties.some((spec) => (Array.isArray(o.tags) && o.tags.includes(spec)) || (Array.isArray(o.categories) && o.categories.includes(spec)))
      );
    }
    if (selectedIssueFocus.length > 0) {
      result = result.filter((o) => selectedIssueFocus.some((issue) => Array.isArray(o.issue_focus) && o.issue_focus.includes(issue)));
    }
    if (selectedTactics.length > 0) {
      result = result.filter((o) => selectedTactics.some((tactic) => Array.isArray(o.program_tactic_focus) && o.program_tactic_focus.includes(tactic)));
    }
    if (selectedLegalStructures.length > 0) {
      result = result.filter((o) => selectedLegalStructures.includes(o.legal_structure));
    }
    if (selectedGeographyScopes.length > 0) {
      result = result.filter((o) => selectedGeographyScopes.includes(o.geography_scope));
    }
    if (selectedStates.length > 0) {
      result = result.filter((o) => selectedStates.some((state) => Array.isArray(o.states_served) && o.states_served.includes(state)));
    }
    if (remoteOnly) result = result.filter((o) => o.remote_only);
    if (verifiedOnly) result = result.filter((o) => o.is_verified);
    if (womenOwned) result = result.filter((o) => o.women_owned);
    if (bipocOwned) result = result.filter((o) => o.bipoc_owned);
    if (unionizedWorkforce) result = result.filter((o) => o.unionized_workforce);
    if (activeValues.length > 0) result = result.filter((o) => activeValues.every((v) => o[v]));

    if (selectedTargetConstituencies.length > 0) result = result.filter((o) => selectedTargetConstituencies.some((val) => Array.isArray(o.target_constituencies) && o.target_constituencies.includes(val)));
    if (selectedProgramTacticFocus.length > 0) result = result.filter((o) => selectedProgramTacticFocus.some((val) => Array.isArray(o.program_tactic_focus) && o.program_tactic_focus.includes(val)));
    if (selectedGeographyRegions.length > 0) result = result.filter((o) => selectedGeographyRegions.some((val) => Array.isArray(o.geography_regions) && o.geography_regions.includes(val)));
    if (selectedOrgValues.length > 0) result = result.filter((o) => selectedOrgValues.some((val) => Array.isArray(o.org_values) && o.org_values.includes(val)));
    if (selectedTrainingFocus.length > 0) result = result.filter((o) => selectedTrainingFocus.some((val) => Array.isArray(o.training_focus) && o.training_focus.includes(val)));
    if (selectedLanguagesServed.length > 0) result = result.filter((o) => selectedLanguagesServed.some((val) => Array.isArray(o.languages_served) && o.languages_served.includes(val)));
    if (selectedHiringStatuses.length > 0) result = result.filter((o) => selectedHiringStatuses.includes(o.hiring_status));
    if (selectedBudgetScales.length > 0) result = result.filter((o) => selectedBudgetScales.includes(o.budget_scale));
    if (selectedTeamSizes.length > 0) result = result.filter((o) => selectedTeamSizes.includes(o.team_size));
    if (selectedOrgTypes.length > 0) result = result.filter((o) => selectedOrgTypes.includes(o.org_type));

    if (endorsesCandidates) result = result.filter((o) => o.endorses_candidates);
    if (donatesToCandidates) result = result.filter((o) => o.donates_to_candidates);
    if (makesIndependentExpenditures) result = result.filter((o) => o.makes_independent_expenditures);
    if (offersFellowships) result = result.filter((o) => o.offers_fellowships);
    if (offersGrants) result = result.filter((o) => o.offers_grants);

    // Premium sorting - always prioritize paid members first
    const membershipOrder = { large: 4, medium: 3, small: 2, none: 1 };
    result.sort((a, b) => {
      const aBoosted = a.boosted_until && new Date(a.boosted_until) > new Date() ? 1 : 0;
      const bBoosted = b.boosted_until && new Date(b.boosted_until) > new Date() ? 1 : 0;
      if (aBoosted !== bBoosted) return bBoosted - aBoosted;

      const aTier = membershipOrder[a.membership_plan] || 0;
      const bTier = membershipOrder[b.membership_plan] || 0;
      if (aTier !== bTier) return bTier - aTier;

      // Within the same tier, more complete profiles rank higher than sparse ones
      const aComplete = orgCompletenessScore(a);
      const bComplete = orgCompletenessScore(b);
      if (aComplete !== bComplete) return bComplete - aComplete;

      // Then apply user-selected sort
      if (sortBy === "featured") {
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      } else if (sortBy === "newest") {
        return new Date(b.created_date) - new Date(a.created_date);
      } else {
        return a.org_name?.localeCompare(b.org_name) || 0;
      }
    });
    return result;
  }, [sourceList, search, orgType, selectedLocations, selectedSpecialties, selectedIssueFocus, selectedTactics, selectedLegalStructures, selectedGeographyScopes, selectedStates, remoteOnly, verifiedOnly, womenOwned, bipocOwned, unionizedWorkforce, activeValues, sortBy]);

  const activeFilters = [
    orgType !== "all",
    selectedLocations.length > 0,
    selectedSizes.length > 0,
    selectedSpecialties.length > 0,
    selectedIssueFocus.length > 0,
    selectedTactics.length > 0,
    selectedLegalStructures.length > 0,
    selectedGeographyScopes.length > 0,
    selectedStates.length > 0,
    remoteOnly,
    verifiedOnly,
    womenOwned,
    bipocOwned,
    unionizedWorkforce,
    activeValues.length > 0,
    selectedTargetConstituencies.length > 0,
    selectedProgramTacticFocus.length > 0,
    selectedGeographyRegions.length > 0,
    selectedOrgValues.length > 0,
    selectedTrainingFocus.length > 0,
    selectedLanguagesServed.length > 0,
    selectedHiringStatuses.length > 0,
    selectedBudgetScales.length > 0,
    selectedTeamSizes.length > 0,
    selectedOrgTypes.length > 0,
    endorsesCandidates,
    donatesToCandidates,
    makesIndependentExpenditures,
    offersFellowships,
    offersGrants,
  ].filter(Boolean).length;

  const resetFilters = () => {
    setOrgType("all");
    setSelectedTargetConstituencies([]);
    setSelectedProgramTacticFocus([]);
    setSelectedGeographyRegions([]);
    setSelectedOrgValues([]);
    setSelectedTrainingFocus([]);
    setSelectedLanguagesServed([]);
    setSelectedHiringStatuses([]);
    setSelectedBudgetScales([]);
    setSelectedTeamSizes([]);
    setSelectedOrgTypes([]);
    setEndorsesCandidates(false);
    setDonatesToCandidates(false);
    setMakesIndependentExpenditures(false);
    setOffersFellowships(false);
    setOffersGrants(false);
    setSelectedLocations([]);
    setSelectedSizes([]);
    setSelectedSpecialties([]);
    setSelectedIssueFocus([]);
    setSelectedTactics([]);
    setSelectedLegalStructures([]);
    setSelectedGeographyScopes([]);
    setSelectedStates([]);
    setRemoteOnly(false);
    setVerifiedOnly(false);
    setWomenOwned(false);
    setBipocOwned(false);
    setUnionizedWorkforce(false);
    setActiveValues([]);
  };

  const toggleCompare = (orgId) => {
    setCompareList((prev) =>
      prev.includes(orgId) ? prev.filter((id) => id !== orgId) : [...prev, orgId]
    );
  };

  const goToCompare = () => {
    navigate(createPageUrl("ConsultantCompare") + `?ids=${compareList.join(",")}`);
  };

  const selectedVendors = sourceList.filter((org) => compareList.includes(org.id));

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Hero Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 bg-[#144fd9]/10 text-[#144fd9] text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-4">
                <Building2 className="w-3 h-3" /> Organizations
              </div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900">Organizations Powering the Movement</h1>
              <p className="text-slate-500 mt-4 text-lg leading-relaxed">
                Explore the ecosystem of campaigns, nonprofits, unions, firms, and partners driving change.
              </p>
              <div className="mt-4 inline-block bg-amber-50 text-amber-800 text-sm px-4 py-2 rounded-lg border border-amber-200">
                <strong>Note:</strong> We are actively growing this directory. A lack of listings in a specific area or issue simply means they haven't been added to our database yet!
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link to={createPageUrl("WhyListYourOrg")}>
                <Button className="bg-slate-900 text-white hover:bg-slate-800 rounded-full px-6 shadow-sm">
                  List Your Organization
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Marketplace-style discovery bar */}
        <div className="bg-[#fbf7f1] border border-[#ddd6cc] rounded-[22px] p-4 md:p-5 mb-8 shadow-sm">
          <div className="flex flex-col xl:flex-row xl:items-center gap-4 justify-between">
            <div className="flex flex-col md:flex-row gap-3 flex-1">
              <div className="relative flex-[1.4] min-w-[240px]">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search organizations, services, issues, locations..."
                  className="w-full pl-11 pr-10 py-3.5 bg-white border border-[#ddd6cc] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#144fd9]/15 placeholder:text-slate-400"
                />
                {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 p-1"><X className="w-3.5 h-3.5 text-slate-500" /></button>}
              </div>

              <Select value={orgType} onValueChange={setOrgType}>
                <SelectTrigger className="w-full md:w-[210px] bg-white border-[#ddd6cc] rounded-xl h-[50px]">
                  <SelectValue placeholder="All organization types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All organization types</SelectItem>
                  {(tab === "vendors" ? VENDOR_TYPES : ORG_CAUSE_TYPES).map((type) => <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full md:w-[170px] bg-white border-[#ddd6cc] rounded-xl h-[50px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="featured">Featured First</SelectItem>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="name">Name A-Z</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2 justify-between xl:justify-end">
              <div className="text-sm text-slate-500 whitespace-nowrap"><span className="font-semibold text-slate-900">{filtered.length}</span> results</div>
              <div className="flex items-center bg-white border border-[#ddd6cc] p-1 rounded-xl">
                <button onClick={() => setViewMode("list")} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${viewMode === "list" ? "bg-[#0d1117] text-white" : "text-slate-600"}`}><List className="w-4 h-4" /> List</button>
                <button onClick={() => setViewMode("map")} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium ${viewMode === "map" ? "bg-[#0d1117] text-white" : "text-slate-600"}`}><MapIcon className="w-4 h-4" /> Map</button>
              </div>
            </div>
          </div>
        </div>

        {/* Secondary mode switch */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <button onClick={() => { setTab("vendors"); setOrgType("all"); }} className={`px-4 py-2 rounded-full text-sm font-semibold border ${tab === "vendors" ? "bg-black text-white border-black" : "bg-white border-slate-200 text-slate-600"}`}>Consultants & Vendors</button>
          <button onClick={() => { setTab("orgs"); setOrgType("all"); }} className={`px-4 py-2 rounded-full text-sm font-semibold border ${tab === "orgs" ? "bg-black text-white border-black" : "bg-white border-slate-200 text-slate-600"}`}>Organizations & Causes</button>
          {activeFilters > 0 && <button onClick={resetFilters} className="text-sm text-[#144fd9] font-medium ml-1">Clear {activeFilters} filter{activeFilters === 1 ? "" : "s"}</button>}
        </div>

        {/* Existing controls retained below for admin heatmap and deep-filter access */}
        <div className="bg-white p-3 rounded-2xl border border-slate-200 mb-8 flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-xl w-full md:w-auto overflow-x-auto">
            <button
              onClick={() => { setTab("vendors"); setOrgType("all"); }}
              className={`flex-1 md:flex-none px-6 py-2.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${tab === "vendors" ? "bg-white shadow-sm text-[#144fd9] ring-1 ring-slate-200" : "text-slate-500 hover:text-slate-900"}`}
            >
              Consultants &amp; Vendors
            </button>
            <button
              onClick={() => { setTab("orgs"); setOrgType("all"); }}
              className={`flex-1 md:flex-none px-6 py-2.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${tab === "orgs" ? "bg-white shadow-sm text-[#144fd9] ring-1 ring-slate-200" : "text-slate-500 hover:text-slate-900"}`}
            >
              Organizations &amp; Causes
            </button>
          </div>

          <div className="flex items-center bg-slate-50 p-1 rounded-xl overflow-x-auto">
            <button
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${viewMode === "list" ? "bg-white shadow-sm text-slate-900" : "text-slate-500 hover:text-slate-900"}`}
            >
              <List className="w-4 h-4" /> List
            </button>
            <button
              onClick={() => setViewMode("map")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${viewMode === "map" ? "bg-white shadow-sm text-slate-900" : "text-slate-500 hover:text-slate-900"}`}
            >
              <MapIcon className="w-4 h-4" /> Map
            </button>
            {user?.role === "admin" && (
              <button
                onClick={() => setViewMode("heatmap")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${viewMode === "heatmap" ? "bg-white shadow-sm text-orange-600 ring-1 ring-orange-200" : "text-slate-500 hover:text-orange-600"}`}
              >
                <Flame className="w-4 h-4" /> Coverage Heatmap
              </button>
            )}
          </div>

          <div className="text-xs text-slate-500 hidden lg:block">Use advanced filters to narrow by geography, issue, identity, hiring status and more.</div>
        </div>

          {/* Main Content with Sidebar */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <div className="w-full lg:w-64 shrink-0 space-y-6">
          <FilterSidebar
            orgTypes={availableOrgTypes}
            budgetScales={availableBudgetScales}
            teamSizes={availableTeamSizes}
            targetConstituencies={availableTargetConstituencies}
            programTacticFocus={availableProgramTacticFocus}
            geographyRegions={availableGeographyRegions}
            orgValues={availableOrgValues}
            trainingFocus={availableTrainingFocus}
            languagesServed={availableLanguagesServed}
            hiringStatuses={availableHiringStatuses}
            
            selectedOrgTypes={selectedOrgTypes}
            selectedBudgetScales={selectedBudgetScales}
            selectedTeamSizes={selectedTeamSizes}
            selectedTargetConstituencies={selectedTargetConstituencies}
            selectedProgramTacticFocus={selectedProgramTacticFocus}
            selectedGeographyRegions={selectedGeographyRegions}
            selectedOrgValues={selectedOrgValues}
            selectedTrainingFocus={selectedTrainingFocus}
            selectedLanguagesServed={selectedLanguagesServed}
            selectedHiringStatuses={selectedHiringStatuses}

            endorsesCandidates={endorsesCandidates}
            donatesToCandidates={donatesToCandidates}
            makesIndependentExpenditures={makesIndependentExpenditures}
            offersFellowships={offersFellowships}
            offersGrants={offersGrants}

            onOrgTypeChange={toggleOrgType}
            onBudgetScaleChange={toggleBudgetScale}
            onTeamSizeChange={toggleTeamSize}
            onTargetConstituencyChange={toggleTargetConstituency}
            onProgramTacticFocusChange={toggleProgramTacticFocus}
            onGeographyRegionChange={toggleGeographyRegion}
            onOrgValueChange={toggleOrgValue}
            onTrainingFocusChange={toggleTrainingFocus}
            onLanguageServedChange={toggleLanguageServed}
            onHiringStatusChange={toggleHiringStatus}
            
            onEndorsesCandidatesChange={setEndorsesCandidates}
            onDonatesToCandidatesChange={setDonatesToCandidates}
            onMakesIndependentExpendituresChange={setMakesIndependentExpenditures}
            onOffersFellowshipsChange={setOffersFellowships}
            onOffersGrantsChange={setOffersGrants}

            locations={availableLocations}
            sizes={[]}
            specialties={availableSpecialties}
            issueFocus={availableIssueFocus}
            tactics={availableTactics}
            legalStructures={availableLegalStructures}
            geographyScopes={availableGeographyScopes}
            states={availableStates}
            selectedLocations={selectedLocations}
            selectedSizes={selectedSizes}
            selectedSpecialties={selectedSpecialties}
            selectedIssueFocus={selectedIssueFocus}
            selectedTactics={selectedTactics}
            selectedLegalStructures={selectedLegalStructures}
            selectedGeographyScopes={selectedGeographyScopes}
            selectedStates={selectedStates}
            verifiedOnly={verifiedOnly}
            womenOwned={womenOwned}
            bipocOwned={bipocOwned}
            unionizedWorkforce={unionizedWorkforce}
            onLocationChange={toggleLocation}
            onSizeChange={toggleSize}
            onSpecialtyChange={toggleSpecialty}
            onIssueFocusChange={toggleIssueFocus}
            onTacticChange={toggleTactic}
            onLegalStructureChange={toggleLegalStructure}
            onGeographyScopeChange={toggleGeographyScope}
            onStateChange={toggleState}
            onVerifiedChange={setVerifiedOnly}
            onWomenOwnedChange={setWomenOwned}
            onBipocOwnedChange={setBipocOwned}
            onUnionizedWorkforceChange={setUnionizedWorkforce}
            onReset={resetFilters}
            activeFiltersCount={activeFilters}
          />
          <AdBanner placement="directory_sidebar" className="w-full aspect-square hidden lg:flex" />
        </div>

        {/* Results */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-medium text-slate-600">
              {filtered.length} <span className="text-slate-400 font-normal">{tab === "vendors" ? "vendor" : "organization"}{filtered.length !== 1 ? "s" : ""} found</span>
            </p>
            {tab === "vendors" && compareList.length > 0 && (
              <p className="text-xs text-[#144fd9] font-semibold bg-[#144fd9]/10 px-3 py-1 rounded-full">
                {compareList.length} selected for comparison
              </p>
            )}
          </div>

          {/* Cross-linking CTAs */}
          {tab === "orgs" && (
            <div className="mb-6 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-sm text-slate-900">Looking for your next role?</h3>
                <p className="text-xs text-slate-500 mt-1">Explore open positions across campaigns, nonprofits, and progressive organizations.</p>
              </div>
              <Link to={createPageUrl("Jobs")} className="shrink-0">
                <Button className="bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full text-xs font-bold uppercase tracking-wider px-5 shadow-sm">
                  View Open Jobs
                </Button>
              </Link>
            </div>
          )}
          {tab === "vendors" && (
            <div className="mb-6 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-sm text-slate-900">Are you a service provider?</h3>
                <p className="text-xs text-slate-500 mt-1">Claim your listing or upgrade to stand out to campaigns and organizations.</p>
              </div>
              <Link to={createPageUrl("WhyListYourOrg")} className="shrink-0">
                <Button variant="outline" className="border-[#144fd9]/20 text-[#144fd9] hover:bg-[#144fd9]/5 rounded-full text-xs font-bold uppercase tracking-wider px-5 shadow-sm">
                  Promote Your Firm
                </Button>
              </Link>
            </div>
          )}

          {/* Compare & RFP hint banner */}
          {tab === "vendors" && compareList.length === 0 && viewMode === "list" && (
            <div className="mb-5 flex items-center gap-3 bg-[#144fd9]/5 border border-[#144fd9]/15 rounded-xl px-4 py-3">
              <Scale className="w-4 h-4 text-[#144fd9] shrink-0" />
              <p className="text-xs text-[#144fd9]">
                <strong>Tip:</strong> Check boxes on cards to <strong>compare side-by-side</strong> or <strong>request proposals</strong> from multiple vendors.
              </p>
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="border border-[#ded8cf] rounded-[22px] h-[520px] animate-pulse bg-white" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <Building2 className="w-12 h-12 text-black/10 mx-auto" />
              <p className="mt-4 text-black/40">No {tab === "vendors" ? "vendors" : "organizations"} found matching your criteria.</p>
            </div>
          ) : viewMode === "map" ? (
            <DirectoryMap organizations={filtered} />
          ) : viewMode === "heatmap" && user?.role === "admin" ? (
            <DirectoryAdminHeatmap organizations={filtered} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.slice(0, 3).map((org) => (
                <div key={org.id} className="relative">
                  {tab === "vendors" && (
                    <div className="absolute top-4 left-4 z-20">
                      <Checkbox checked={compareList.includes(org.id)} onCheckedChange={() => toggleCompare(org.id)} className="bg-white border-2 border-black/20 shadow-sm data-[state=checked]:bg-[#144fd9] data-[state=checked]:border-[#144fd9]" />
                    </div>
                  )}
                  <DirectoryOrgCard org={org} jobCount={jobCounts[org.id] || 0} serviceCount={serviceCounts[org.id] || 0} onTagClick={(tag) => setSearch(tag)} />
                </div>
              ))}
              {!user && filtered.length > 3 && (
                <div className="relative col-span-full mt-4">
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center rounded-2xl p-6 text-center border border-black/10">
                    <div className="w-14 h-14 bg-[#144fd9] text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <Lock className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">Unlock the Full Organization Network</h3>
                    <p className="text-sm text-black/70 mb-6 max-w-sm mx-auto">
                      Join the GAIN Power network for free to explore thousands of progressive organizations and consultants.
                    </p>
                    <Button onClick={() => base44.auth.redirectToLogin()} className="bg-black text-white hover:bg-black/80 rounded-full px-8 py-2 text-sm font-bold uppercase tracking-wider">
                      Join Now
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 opacity-30 select-none pointer-events-none">
                    {filtered.slice(3, 7).map((org) => (
                      <div key={org.id} className="relative">
                        <DirectoryOrgCard org={org} jobCount={jobCounts[org.id] || 0} serviceCount={serviceCounts[org.id] || 0} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {user && filtered.slice(3).map((org) => (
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
                  <DirectoryOrgCard org={org} jobCount={jobCounts[org.id] || 0} serviceCount={serviceCounts[org.id] || 0} onTagClick={(tag) => setSearch(tag)} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      </div>

      {/* Compare Bar */}
      {tab === "vendors" && compareList.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
          <div className="bg-black text-white rounded-2xl shadow-2xl px-6 py-4 flex items-center gap-4">
            <Scale className="w-5 h-5" />
            <span className="font-semibold">
              {compareList.length} consultant{compareList.length !== 1 ? "s" : ""} selected
            </span>
            <Button
              onClick={() => setRfpDialogOpen(true)}
              className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90"
            >
              Request Proposals
            </Button>
            <Button
              onClick={goToCompare}
              disabled={compareList.length < 2}
              className="bg-white text-black hover:bg-white/90"
            >
              Compare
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

      {/* RFP Dialog */}
      <RFPRequestDialog
        isOpen={rfpDialogOpen}
        onClose={() => setRfpDialogOpen(false)}
        selectedVendors={selectedVendors}
      />
    </div>
  );
}