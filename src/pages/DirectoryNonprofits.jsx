import React, { useState, useMemo, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Search, X, Building2, ArrowLeft, Landmark, Scale, Send } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import OrgCard from "../components/shared/OrgCard";
import FilterSidebar from "../components/directory/FilterSidebar";
import NonprofitCategoryGrid from "../components/directory/NonprofitCategoryGrid";
import RFPRequestDialog from "../components/directory/RFPRequestDialog";
import { orgCompletenessScore } from "@/utils/orgCompletion";
import { publicList } from "@/lib/publicContent";
import { serviceOptions } from "@/lib/directoryFilters";
import { SECTOR_LABELS, SECTOR_DESCRIPTIONS, ORG_TYPE_LABELS, getOrganizationSector, sectorQuery } from "@/lib/organizationTaxonomy";
import { LEGAL_STRUCTURE_LABELS } from "@/lib/orgFieldLabels";

export default function DirectoryNonprofits({ sector = "nonprofit" }) {
  const sectorLabel = SECTOR_LABELS[sector];
  useEffect(() => {
    base44.auth.isAuthenticated().then((auth) => { if (!auth) base44.auth.redirectToLogin(); });
  }, []);

  const urlParams = new URLSearchParams(window.location.search);
  const [search, setSearch] = useState(urlParams.get("q") || "");
  const [showResults, setShowResults] = useState(!!urlParams.get("q"));
  const [selectedOrgTypeFilter, setSelectedOrgTypeFilter] = useState(null);
  // The businesses directory skips the category landing grid and shows all
  // organizations directly with the filter sidebar.
  const isLandingView = sector !== "business" && !showResults && !search;

  const handleSelectCategory = (orgType) => {
    setSelectedOrgTypeFilter(orgType);
    setShowResults(true);
  };

  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedSpecialties, setSelectedSpecialties] = useState([]);
  const [selectedGeographyScopes, setSelectedGeographyScopes] = useState([]);
  const [selectedStates, setSelectedStates] = useState([]);
  const [selectedConstituencies, setSelectedConstituencies] = useState([]);
  const [selectedTactics, setSelectedTactics] = useState([]);
  const [selectedLegalStructures, setSelectedLegalStructures] = useState([]);
  const [selectedIssueFocus, setSelectedIssueFocus] = useState([]);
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
  const [compareList, setCompareList] = useState([]);
  const [rfpDialogOpen, setRfpDialogOpen] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [progressiveClientsOnly, setProgressiveClientsOnly] = useState(false);
  const [womenOwned, setWomenOwned] = useState(false);
  const [bipocOwned, setBipocOwned] = useState(false);
  const [unionizedWorkforce, setUnionizedWorkforce] = useState(false);

  const toggleCompare = (orgId) => setCompareList((prev) =>
    prev.includes(orgId) ? prev.filter((id) => id !== orgId) : prev.length < 4 ? [...prev, orgId] : prev
  );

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

  const { data: orgs = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ["organizations-directory", sector],
    // The directory is read in 100-record pages. A single failed page must never
    // blank the whole directory: each page is attempted twice before giving up,
    // and anything already loaded is kept.
    queryFn: async () => {
      const readPage = async (skip) => {
        let lastError;
        for (let attempt = 0; attempt < 2; attempt += 1) {
          try {
            return await publicList("Organization", sectorQuery(sector), "id", 100, skip);
          } catch (err) {
            lastError = err;
            if (attempt === 0) await new Promise((r) => setTimeout(r, 400));
          }
        }
        throw lastError;
      };

      const rows = [];
      for (let skip = 0; skip < 2000; skip += 100) {
        let batch;
        try {
          batch = await readPage(skip);
        } catch (err) {
          if (rows.length === 0) throw err;
          break;
        }
        if (!Array.isArray(batch) || batch.length === 0) break;
        rows.push(...batch);
        if (batch.length < 100) break;
      }
      return rows.filter(org => getOrganizationSector(org) === sector);
    },
    staleTime: 5 * 60 * 1000,
    retry: 3,
    retryDelay: (attempt) => Math.min(1000 * attempt, 3000),
  });

  const selectedVendors = useMemo(
    () => orgs.filter((org) => compareList.includes(org.id)),
    [orgs, compareList]
  );

  // Services are built from what the organizations list about themselves, so
  // every offered service matches real listings.
  const availableSpecialties = useMemo(() => serviceOptions(orgs), [orgs]);

  const availableLocations = useMemo(() => {
    const locs = new Set(orgs.filter((o) => o.primary_location).map((o) => o.primary_location));
    return Array.from(locs).sort().map((loc) => ({ value: loc, label: loc }));
  }, [orgs]);

  const geographyScopes = [
    { value: "national", label: "National" },
    { value: "state", label: "State" },
    { value: "district", label: "District" },
    { value: "county", label: "County" },
    { value: "city", label: "City / Local" },
  ];

  const US_STATES = ["Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"];
  const statesServed = useMemo(() => {
    const states = new Set();
    orgs.forEach((o) => {
      if (Array.isArray(o.states_served)) o.states_served.forEach((s) => states.add(s));
    });
    return US_STATES.filter((s) => states.has(s)).map((s) => ({ value: s, label: s }));
  }, [orgs]);

  const constituencies = useMemo(() => {
    const cons = new Set();
    orgs.forEach((o) => {
      if (Array.isArray(o.constituencies_served)) o.constituencies_served.forEach((c) => cons.add(c));
    });
    return Array.from(cons).sort().map((c) => ({ value: c, label: c }));
  }, [orgs]);

  const tactics = [
    { value: "Consumer Education", label: "Consumer Education" },
    { value: "Volunteer Recruitment", label: "Volunteer Recruitment" },
    { value: "Content Creation", label: "Content Creation" },
    { value: "Indirect Voter Registration", label: "Indirect Voter Registration" },
    { value: "Direct Voter Registration", label: "Direct Voter Registration" },
    { value: "Rural Doors", label: "Rural Doors" },
    { value: "Cold Texting", label: "Cold Texting" },
    { value: "Warm List Texting", label: "Warm List Texting" },
    { value: "Relational Texting", label: "Relational Texting" },
    { value: "Warm Email Campaigns", label: "Warm Email Campaigns" },
    { value: "Personalized Postcards", label: "Personalized Postcards" },
    { value: "Postering, Leaflets, Lit Drops", label: "Postering, Leaflets, Lit Drops" },
    { value: "Social Media Campaigns", label: "Social Media Campaigns" },
    { value: "Influencer Programs", label: "Influencer Programs" },
    { value: "Tabling and On-Site or Hot Spot Canvassing", label: "Tabling and On-Site or Hot Spot Canvassing" },
    { value: "Organizing Events", label: "Organizing Events" },
    { value: "Digital Ads", label: "Digital Ads" },
    { value: "Federal Policy Advocacy", label: "Federal Policy Advocacy" },
    { value: "State Policy Advocacy", label: "State Policy Advocacy" },
    { value: "Local Policy Advocacy", label: "Local Policy Advocacy" },
    { value: "Paid Canvassing", label: "Paid Canvassing" },
    { value: "Phone Banking", label: "Phone Banking" },
    { value: "Coalition Building", label: "Coalition Building" },
    { value: "Community Organizing", label: "Community Organizing" },
    { value: "Research & Polling", label: "Research & Polling" },
    { value: "Earned Media / PR", label: "Earned Media / PR" },
    { value: "Direct Mail", label: "Direct Mail" },
    { value: "Legal & Litigation", label: "Legal & Litigation" },
  ];

  const availableIssueFocus = useMemo(() => {
    const issues = new Set();
    orgs.forEach((o) => {
      if (Array.isArray(o.issue_focus)) o.issue_focus.forEach((i) => issues.add(i));
    });
    return Array.from(issues).sort().map((issue) => ({ value: issue, label: issue.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) }));
  }, [orgs]);

  const getOptions = (key, isArray = true) => {
    const items = new Set();
    orgs.forEach((o) => {
      if (isArray && Array.isArray(o[key])) o[key].forEach((i) => items.add(i));
      else if (!isArray && o[key]) items.add(o[key]);
    });
    return Array.from(items).sort().map((item) => ({ value: item, label: key === "org_type" ? (ORG_TYPE_LABELS[item] || item) : item.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) }));
  };

  const availableTargetConstituencies = useMemo(() => getOptions("target_constituencies"), [orgs]);
  const availableProgramTacticFocus = useMemo(() => getOptions("program_tactic_focus"), [orgs]);
  const availableGeographyRegions = useMemo(() => getOptions("geography_regions"), [orgs]);
  const availableOrgValues = useMemo(() => getOptions("org_values"), [orgs]);
  const availableTrainingFocus = useMemo(() => getOptions("training_focus"), [orgs]);
  const availableLanguagesServed = useMemo(() => getOptions("languages_served"), [orgs]);
  // Hiring discovery belongs to the Jobs layer, not the organization directory.
  const availableBudgetScales = useMemo(() => getOptions("budget_scale", false), [orgs]);
  const availableTeamSizes = useMemo(() => getOptions("team_size", false), [orgs]);
  const availableOrgTypes = useMemo(() => getOptions("org_type", false), [orgs]);

  // A category landing grid only helps when the loaded records actually split into
  // more than one organization type. Otherwise every tile leads to an empty list,
  // so the directory opens straight into the filtered results instead.
  const browseByCategory = isLandingView && availableOrgTypes.length > 1;

  const toggleLocation = (loc) => {
    setSelectedLocations((prev) => prev.includes(loc) ? prev.filter((l) => l !== loc) : [...prev, loc]);
  };

  const toggleSpecialty = (spec) => {
    setSelectedSpecialties((prev) => prev.includes(spec) ? prev.filter((s) => s !== spec) : [...prev, spec]);
  };

  const toggleGeographyScope = (scope) => {
    setSelectedGeographyScopes((prev) => prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]);
  };

  const toggleState = (state) => {
    setSelectedStates((prev) => prev.includes(state) ? prev.filter((s) => s !== state) : [...prev, state]);
  };

  const toggleConstituency = (con) => {
    setSelectedConstituencies((prev) => prev.includes(con) ? prev.filter((c) => c !== con) : [...prev, con]);
  };

  const toggleTactic = (tac) => {
    setSelectedTactics((prev) => prev.includes(tac) ? prev.filter((t) => t !== tac) : [...prev, tac]);
  };

  const toggleIssueFocus = (issue) => {
    setSelectedIssueFocus((prev) => prev.includes(issue) ? prev.filter((i) => i !== issue) : [...prev, issue]);
  };

  const toggleLegalStructure = (struct) => {
    setSelectedLegalStructures((prev) => prev.includes(struct) ? prev.filter((s) => s !== struct) : [...prev, struct]);
  };

  const filtered = useMemo(() => {
    let result = [...orgs];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (o) =>
          o.org_name?.toLowerCase().includes(q) ||
          ORG_TYPE_LABELS[o.org_type]?.toLowerCase().includes(q) ||
          o.tagline?.toLowerCase().includes(q) ||
          (Array.isArray(o.tags) && o.tags.some((t) => t.toLowerCase().includes(q))) ||
          (Array.isArray(o.categories) && o.categories.some((c) => c.toLowerCase().includes(q))) ||
          o.primary_location?.toLowerCase().includes(q)
      );
    }

    if (selectedOrgTypeFilter) result = result.filter((o) => o.org_type === selectedOrgTypeFilter);
    if (selectedLocations.length > 0) result = result.filter((o) => selectedLocations.includes(o.primary_location));
    if (selectedSpecialties.length > 0) {
      result = result.filter((o) =>
        selectedSpecialties.some((spec) => (Array.isArray(o.tags) && o.tags.includes(spec)) || (Array.isArray(o.categories) && o.categories.includes(spec)))
      );
    }
    if (selectedGeographyScopes.length > 0) result = result.filter((o) => selectedGeographyScopes.includes(o.geography_scope));
    if (selectedStates.length > 0) result = result.filter((o) => Array.isArray(o.states_served) && o.states_served.some((s) => selectedStates.includes(s)));
    if (selectedConstituencies.length > 0) result = result.filter((o) => Array.isArray(o.constituencies_served) && o.constituencies_served.some((c) => selectedConstituencies.includes(c)));
    if (selectedTactics.length > 0) result = result.filter((o) => Array.isArray(o.tactics_programs) && o.tactics_programs.some((t) => selectedTactics.includes(t)));
    if (selectedLegalStructures.length > 0) result = result.filter((o) => selectedLegalStructures.includes(o.legal_structure));
    if (selectedIssueFocus.length > 0) result = result.filter((o) => Array.isArray(o.issue_focus) && o.issue_focus.some((i) => selectedIssueFocus.includes(i)));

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

    if (verifiedOnly) result = result.filter(o => o.is_verified || o.verification_status === "verified");
    if (progressiveClientsOnly) result = result.filter(o => o.progressive_clients_only);
    if (womenOwned) result = result.filter(o => o.women_owned);
    if (bipocOwned) result = result.filter(o => o.black_owned || o.latino_owned || o.aapi_owned || o.indigenous_owned || o.majority_minority_owned);
    // unionized_workforce is an enum (yes / no / not_answered); "not_answered" must not match.
    if (unionizedWorkforce) result = result.filter(o => o.unionized_workforce === "yes" || o.values_union_friendly);
    if (endorsesCandidates) result = result.filter((o) => o.endorses_candidates);
    if (donatesToCandidates) result = result.filter((o) => o.donates_to_candidates);
    if (makesIndependentExpenditures) result = result.filter((o) => o.makes_independent_expenditures);
    if (offersFellowships) result = result.filter((o) => o.offers_fellowships);
    if (offersGrants) result = result.filter((o) => o.offers_grants);

    // Featured organizations are always pinned to the top, whichever sort is
    // chosen. The sort then orders the featured group and the rest.
    const membershipOrder = { large: 4, medium: 3, small: 2, none: 1 };
    result.sort((a, b) => {
      const aFeatured = a.featured ? 1 : 0;
      const bFeatured = b.featured ? 1 : 0;
      if (aFeatured !== bFeatured) return bFeatured - aFeatured;

      if (sortBy === "newest") return new Date(b.created_date) - new Date(a.created_date);
      if (sortBy === "updated") return new Date(b.updated_date) - new Date(a.updated_date);
      if (sortBy === "name") return (a.org_name || "").localeCompare(b.org_name || "");

      // Featured (default): strongest listings first — membership tier, then
      // how complete the profile is, then alphabetical.
      const aTier = membershipOrder[a.membership_plan] || 0;
      const bTier = membershipOrder[b.membership_plan] || 0;
      if (aTier !== bTier) return bTier - aTier;

      const aComplete = orgCompletenessScore(a);
      const bComplete = orgCompletenessScore(b);
      if (aComplete !== bComplete) return bComplete - aComplete;

      return (a.org_name || "").localeCompare(b.org_name || "");
    });
    return result;
  }, [orgs, search, selectedOrgTypeFilter, selectedLocations, selectedSpecialties, selectedGeographyScopes, selectedStates, selectedConstituencies, selectedTactics, selectedLegalStructures, selectedIssueFocus, selectedTargetConstituencies, selectedProgramTacticFocus, selectedGeographyRegions, selectedOrgValues, selectedTrainingFocus, selectedLanguagesServed, selectedHiringStatuses, selectedBudgetScales, selectedTeamSizes, selectedOrgTypes, endorsesCandidates, donatesToCandidates, makesIndependentExpenditures, offersFellowships, offersGrants, verifiedOnly, progressiveClientsOnly, womenOwned, bipocOwned, unionizedWorkforce, sortBy]);

  const legalStructureOptions = Object.entries(LEGAL_STRUCTURE_LABELS).map(([value, label]) => ({ value, label }));

  // Only offer filter choices that actually match at least one organization in this
  // sector, so no filter can be clicked into an empty result set.
  const availableGeographyScopes = useMemo(
    () => geographyScopes.filter((s) => orgs.some((o) => o.geography_scope === s.value)),
    [orgs]
  );
  const availableTactics = useMemo(
    () => tactics.filter((t) => orgs.some((o) => Array.isArray(o.tactics_programs) && o.tactics_programs.includes(t.value))),
    [orgs]
  );
  const availableLegalStructures = useMemo(
    () => legalStructureOptions.filter((s) => orgs.some((o) => o.legal_structure === s.value)),
    [orgs]
  );
  const availableToggles = useMemo(() => {
    const any = (test) => orgs.some(test);
    return {
      verified: any((o) => o.is_verified || o.verification_status === "verified"),
      progressiveClients: any((o) => o.progressive_clients_only),
      womenOwned: any((o) => o.women_owned),
      bipocOwned: any((o) => o.black_owned || o.latino_owned || o.aapi_owned || o.indigenous_owned || o.majority_minority_owned),
      unionizedWorkforce: any((o) => o.unionized_workforce === "yes" || o.values_union_friendly),
      endorsesCandidates: any((o) => o.endorses_candidates),
      donatesToCandidates: any((o) => o.donates_to_candidates),
      makesIndependentExpenditures: any((o) => o.makes_independent_expenditures),
    };
  }, [orgs]);

  // This directory is about what a firm does and where it works, so the
  // nonprofit/political sections are left out and the type list is hidden
  // (every listing currently shares a single type).
  const isVendor = sector === "business";

  const activeFilters = [
    verifiedOnly, progressiveClientsOnly, womenOwned, bipocOwned, unionizedWorkforce,
    selectedLocations.length > 0,
    selectedSpecialties.length > 0,
    selectedGeographyScopes.length > 0,
    selectedStates.length > 0,
    selectedConstituencies.length > 0,
    selectedTactics.length > 0,
    selectedLegalStructures.length > 0,
    selectedIssueFocus.length > 0,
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
    !!selectedOrgTypeFilter,
    endorsesCandidates,
    donatesToCandidates,
    makesIndependentExpenditures,
    offersFellowships,
    offersGrants,
  ].filter(Boolean).length;

  const resetFilters = () => {
    setVerifiedOnly(false);
    setProgressiveClientsOnly(false);
    setWomenOwned(false);
    setBipocOwned(false);
    setUnionizedWorkforce(false);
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
    setSelectedSpecialties([]);
    setSelectedGeographyScopes([]);
    setSelectedStates([]);
    setSelectedConstituencies([]);
    setSelectedTactics([]);
    setSelectedLegalStructures([]);
    setSelectedIssueFocus([]);
    setSelectedOrgTypeFilter(null);
    setShowResults(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Hero Section */}
      <div className="relative bg-slate-900 rounded-3xl overflow-hidden mb-12 p-8 md:p-12 lg:p-16 shadow-2xl">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?q=80&w=2070&auto=format&fit=crop" alt="Background" className="w-full h-full object-cover opacity-20 mix-blend-overlay" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/90 to-transparent" />
        </div>

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-xs font-semibold mb-6 backdrop-blur-md">
            <Landmark className="w-4 h-4 text-[#12ccf7]" />
            {sectorLabel}
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight mb-6 leading-tight">
            Explore <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#12ccf7] to-[#bffa30]">{sectorLabel.toLowerCase()}</span>.
          </h1>

          <p className="text-lg text-slate-300 mb-8 max-w-2xl leading-relaxed">
            {SECTOR_DESCRIPTIONS[sector]}
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link to={createPageUrl("WhyListYourOrg")}>
              <Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full h-12 px-8 font-bold text-sm tracking-wider uppercase w-full sm:w-auto shadow-[0_0_20px_rgba(18,204,247,0.3)]">
                Create a Listing
              </Button>
            </Link>
            <Button onClick={() => { setShowResults(true); window.scrollTo({ top: 600, behavior: "smooth" }); }} variant="outline" className="bg-transparent border-white/20 text-white hover:bg-white/10 rounded-full h-12 px-8 font-bold text-sm tracking-wider uppercase w-full sm:w-auto">
              Browse All
            </Button>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); if (e.target.value) setShowResults(true); }}
            placeholder={`Search ${sectorLabel.toLowerCase()} by name, issue, type, or location...`}
            className="w-full pl-11 pr-4 py-3 border border-black/10 rounded-xl text-sm focus:outline-none focus:border-black/30"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="w-4 h-4 text-black/30" />
            </button>
          )}
        </div>
      </div>

      {/* Category Landing Grid */}
      {browseByCategory && (
        <NonprofitCategoryGrid sector={sector} categories={availableOrgTypes} onSelectCategory={handleSelectCategory} />
      )}

      {/* Back to categories + sort */}
      {(!isLandingView || !browseByCategory) && (
        <div className="flex items-center justify-between mb-6">
          {browseByCategory ? (
            <button
              onClick={() => { resetFilters(); setShowResults(false); setSearch(""); }}
              className="flex items-center gap-1.5 text-sm text-black/50 hover:text-black transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to categories
            </button>
          ) : <span />}
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-48 rounded-xl border-black/10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="featured">Featured first</SelectItem>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="updated">Recently updated</SelectItem>
              <SelectItem value="name">Name A-Z</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Main Content with Sidebar */}
      <div className={`flex flex-col lg:flex-row gap-6 ${browseByCategory ? "hidden" : ""}`}>
        <FilterSidebar
          showVendorFilters={sector === "business"}
          showPoliticalFilters={sector === "political" || sector === "nonprofit"}
          orgTypes={isVendor ? [] : availableOrgTypes}
          budgetScales={availableBudgetScales}
          teamSizes={availableTeamSizes}
          targetConstituencies={isVendor ? [] : availableTargetConstituencies}
          programTacticFocus={isVendor ? [] : availableProgramTacticFocus}
          geographyRegions={availableGeographyRegions}
          orgValues={isVendor ? [] : availableOrgValues}
          trainingFocus={isVendor ? [] : availableTrainingFocus}
          languagesServed={isVendor ? [] : availableLanguagesServed}

          selectedOrgTypes={selectedOrgTypes}
          selectedBudgetScales={selectedBudgetScales}
          selectedTeamSizes={selectedTeamSizes}
          selectedTargetConstituencies={selectedTargetConstituencies}
          selectedProgramTacticFocus={selectedProgramTacticFocus}
          selectedGeographyRegions={selectedGeographyRegions}
          selectedOrgValues={selectedOrgValues}
          selectedTrainingFocus={selectedTrainingFocus}
          selectedLanguagesServed={selectedLanguagesServed}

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
          onEndorsesCandidatesChange={setEndorsesCandidates}
          onDonatesToCandidatesChange={setDonatesToCandidates}
          onMakesIndependentExpendituresChange={setMakesIndependentExpenditures}
          onOffersFellowshipsChange={setOffersFellowships}
          onOffersGrantsChange={setOffersGrants}

          locations={availableLocations}
          sizes={[]}
          specialties={isVendor ? availableSpecialties : []}
          geographyScopes={availableGeographyScopes}
          states={statesServed}
          constituencies={constituencies}
          tactics={availableTactics}
          issueFocus={isVendor ? [] : availableIssueFocus}
          legalStructures={isVendor ? [] : availableLegalStructures}
          availableToggles={availableToggles}
          selectedLocations={selectedLocations}
          selectedSizes={[]}
          selectedSpecialties={selectedSpecialties}
          selectedGeographyScopes={selectedGeographyScopes}
          selectedStates={selectedStates}
          selectedConstituencies={selectedConstituencies}
          selectedTactics={selectedTactics}
          selectedIssueFocus={selectedIssueFocus}
          selectedLegalStructures={selectedLegalStructures}
          verifiedOnly={verifiedOnly}
          progressiveClientsOnly={progressiveClientsOnly}
          womenOwned={womenOwned}
          bipocOwned={bipocOwned}
          unionizedWorkforce={unionizedWorkforce}
          onProgressiveClientsChange={setProgressiveClientsOnly}
          onWomenOwnedChange={setWomenOwned}
          onBipocOwnedChange={setBipocOwned}
          onUnionizedWorkforceChange={setUnionizedWorkforce}
          onLocationChange={toggleLocation}
          onSizeChange={() => {}}
          onGeographyScopeChange={toggleGeographyScope}
          onStateChange={toggleState}
          onConstituencyChange={toggleConstituency}
          onTacticChange={toggleTactic}
          onIssueFocusChange={toggleIssueFocus}
          onLegalStructureChange={toggleLegalStructure}
          onSpecialtyChange={toggleSpecialty}
          onVerifiedChange={setVerifiedOnly}
          onReset={resetFilters}
          activeFiltersCount={activeFilters}
        />

        {/* Results */}
        <div className="flex-1">
          <p className="text-xs text-black/40 mb-4">{filtered.length} organization{filtered.length !== 1 ? "s" : ""}</p>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="border border-black/8 rounded-2xl h-52 animate-pulse bg-black/[0.02]" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <Building2 className="w-12 h-12 text-black/10 mx-auto" />
              <p className="mt-4 text-black/40">{isError ? "Unable to load this directory right now." : "No organizations found matching your criteria."}</p>
              {isError && (
                <>
                  {error?.message && (
                    <p className="mt-2 text-xs text-black/30 break-words max-w-md mx-auto">{error.message}</p>
                  )}
                  <Button variant="outline" className="mt-4 rounded-full border-black/15" onClick={() => refetch()}>
                    Try again
                  </Button>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filtered.map((org) => (
                <OrgCard
                  key={org.id}
                  org={org}
                  showDonate={true}
                  selectedForCompare={compareList.includes(org.id)}
                  compareListLength={compareList.length}
                  onToggleCompare={() => toggleCompare(org.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {compareList.length > 0 && (
        <div className="fixed bottom-5 left-1/2 z-50 w-[min(920px,calc(100vw-24px))] -translate-x-1/2 rounded-2xl border border-black/10 bg-white p-4 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="flex-1">
              <p className="text-sm font-semibold">Compare up to 4 organizations</p>
              <p className="text-xs text-black/45 mt-0.5">Compare tactics, issues, communities served, geography, hiring, and transparency side by side.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" className="rounded-full" onClick={() => setCompareList([])}>Clear</Button>
              <Link to={`/orgs/compare?ids=${compareList.join(",")}`}>
                <Button disabled={compareList.length < 2} className="rounded-full bg-[#144fd9] text-white hover:bg-[#144fd9]/90">
                  <Scale className="w-4 h-4 mr-1.5" /> Compare ({compareList.length})
                </Button>
              </Link>
              {sector === "business" && (
                <Button
                  variant="outline"
                  className="rounded-full border-black/10 text-black hover:bg-[#12ccf7]/10"
                  onClick={() => setRfpDialogOpen(true)}
                >
                  <Send className="w-4 h-4 mr-1.5" /> Request Proposals
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      <RFPRequestDialog
        isOpen={rfpDialogOpen}
        onClose={() => setRfpDialogOpen(false)}
        selectedVendors={selectedVendors}
      />
    </div>
  );
}