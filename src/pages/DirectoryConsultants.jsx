import React, { useState, useMemo, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Search, X, Building2, Scale, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import OrgCard from "../components/shared/OrgCard";
import FilterSidebar from "../components/directory/FilterSidebar";
import RFPRequestDialog from "../components/directory/RFPRequestDialog";
import ConsultantCategoryGrid from "../components/directory/ConsultantCategoryGrid";

export default function DirectoryConsultants() {
  const navigate = useNavigate();

  useEffect(() => {
    base44.auth.isAuthenticated().then((auth) => { if (!auth) base44.auth.redirectToLogin(); });
  }, []);

  const urlParams = new URLSearchParams(window.location.search);
  const [search, setSearch] = useState(urlParams.get("q") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);
  const [selectedSpecialties, setSelectedSpecialties] = useState([]);
  const [selectedGeographyScopes, setSelectedGeographyScopes] = useState([]);
  const [selectedStates, setSelectedStates] = useState([]);
  const [selectedConstituencies, setSelectedConstituencies] = useState([]);
  const [selectedTactics, setSelectedTactics] = useState([]);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [progressiveClientsOnly, setProgressiveClientsOnly] = useState(false);
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [womenOwned, setWomenOwned] = useState(false);
  const [bipocOwned, setBipocOwned] = useState(false);
  const [unionizedWorkforce, setUnionizedWorkforce] = useState(false);
  const [sortBy, setSortBy] = useState("featured");

  const [selectedTargetConstituencies, setSelectedTargetConstituencies] = useState([]);
  const [selectedProgramTacticFocus, setSelectedProgramTacticFocus] = useState([]);
  const [selectedGeographyRegions, setSelectedGeographyRegions] = useState([]);
  const [selectedOrgValues, setSelectedOrgValues] = useState([]);
  const [selectedTrainingFocus, setSelectedTrainingFocus] = useState([]);
  const [selectedLanguagesServed, setSelectedLanguagesServed] = useState([]);
  const [selectedHiringStatuses, setSelectedHiringStatuses] = useState([]);
  const [selectedOrgTypes, setSelectedOrgTypes] = useState([]);
  
  const [offersFellowships, setOffersFellowships] = useState(false);

  const toggleTargetConstituency = (val) => { setShowResults(true); setSelectedTargetConstituencies((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]); };
  const toggleProgramTacticFocus = (val) => { setShowResults(true); setSelectedProgramTacticFocus((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]); };
  const toggleGeographyRegion = (val) => { setShowResults(true); setSelectedGeographyRegions((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]); };
  const toggleOrgValue = (val) => { setShowResults(true); setSelectedOrgValues((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]); };
  const toggleTrainingFocus = (val) => { setShowResults(true); setSelectedTrainingFocus((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]); };
  const toggleLanguageServed = (val) => { setShowResults(true); setSelectedLanguagesServed((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]); };
  const toggleHiringStatus = (val) => { setShowResults(true); setSelectedHiringStatuses((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]); };
  const toggleOrgType = (val) => { setShowResults(true); setSelectedOrgTypes((prev) => prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]); };
  const [compareList, setCompareList] = useState([]);
  const [rfpDialogOpen, setRfpDialogOpen] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ["consultants"],
    queryFn: () => base44.entities.Organization.filter({ 
      status: "approved",
      org_type: { $in: [
        "political_consulting",
        "tech_data_vendor",
        "creative_media_vendor",
        "legal_compliance_accounting",
        "fundraising_vendor",
        "field_organizing_vendor",
        "training_coaching",
        "other"
      ]}
    }, "-created_date", 300),
  });

  const availableSpecialties = [
    { value: "Coaching", label: "Coaching" },
    { value: "Communications", label: "Communications" },
    { value: "Content Creation", label: "Content Creation" },
    { value: "Data", label: "Data" },
    { value: "Digital Advertising", label: "Digital Advertising" },
    { value: "Digital Buying", label: "Digital Buying" },
    { value: "Digital Fundraising", label: "Digital Fundraising" },
    { value: "Digital Organizing", label: "Digital Organizing" },
    { value: "Donor Advisor", label: "Donor Advisor" },
    { value: "Email Acquisition", label: "Email Acquisition" },
    { value: "Events", label: "Events" },
    { value: "Field", label: "Field" },
    { value: "General Consulting", label: "General Consulting" },
    { value: "Government Relations and Advocacy", label: "Government Relations and Advocacy" },
    { value: "Graphic Design", label: "Graphic Design" },
    { value: "Influencer", label: "Influencer" },
    { value: "IT", label: "IT" },
    { value: "Major Donor Fundraising", label: "Major Donor Fundraising" },
    { value: "Media Buying", label: "Media Buying" },
    { value: "Merchandise", label: "Merchandise" },
    { value: "Operations", label: "Operations" },
    { value: "Organization Development", label: "Organization Development" },
    { value: "Organizing Platform", label: "Organizing Platform" },
    { value: "PAC Fundraising", label: "PAC Fundraising" },
    { value: "Persuasion Mail", label: "Persuasion Mail" },
    { value: "Phones", label: "Phones" },
    { value: "Polling", label: "Polling" },
    { value: "Progressive Media", label: "Progressive Media" },
    { value: "Research", label: "Research" },
    { value: "Socially Responsible Business", label: "Socially Responsible Business" },
    { value: "Staffing", label: "Staffing" },
    { value: "Television", label: "Television" },
    { value: "Texting", label: "Texting" },
    { value: "Tools & Technology", label: "Tools & Technology" },
    { value: "Videography", label: "Videography" },
    { value: "Voiceover", label: "Voiceover" },
    { value: "Website", label: "Website" },
  ];

  const getOptions = (key, isArray = true) => {
    const items = new Set();
    orgs.forEach((o) => {
      if (isArray && Array.isArray(o[key])) o[key].forEach((i) => items.add(i));
      else if (!isArray && o[key]) items.add(o[key]);
    });
    return Array.from(items).sort().map((item) => ({ value: item, label: item.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) }));
  };

  const availableTargetConstituencies = useMemo(() => getOptions("target_constituencies"), [orgs]);
  const availableProgramTacticFocus = useMemo(() => getOptions("program_tactic_focus"), [orgs]);
  const availableGeographyRegions = useMemo(() => getOptions("geography_regions"), [orgs]);
  const availableOrgValues = useMemo(() => getOptions("org_values"), [orgs]);
  const availableTrainingFocus = useMemo(() => getOptions("training_focus"), [orgs]);
  const availableLanguagesServed = useMemo(() => getOptions("languages_served"), [orgs]);
  const availableHiringStatuses = useMemo(() => getOptions("hiring_status", false), [orgs]);
  const availableOrgTypes = [
    { value: "political_consulting", label: "Political Consulting" },
    { value: "tech_data_vendor", label: "Technology & Data" },
    { value: "creative_media_vendor", label: "Creative & Media" },
    { value: "fundraising_vendor", label: "Fundraising" },
    { value: "field_organizing_vendor", label: "Field & Organizing" },
    { value: "legal_compliance_accounting", label: "Legal, Compliance & Finance" },
    { value: "training_coaching", label: "Training & Coaching" },
    { value: "nonprofit_advocacy", label: "Nonprofit & Advocacy" },
    { value: "party_committee", label: "Party Committee" },
    { value: "pac_super_pac", label: "PAC / Super PAC" },
    { value: "voter_education_registration", label: "Voter Education & Registration" },
    { value: "labor_union", label: "Labor Union" },
    { value: "candidate_campaign", label: "Candidate Campaign" },
    { value: "ballot_measure", label: "Ballot Measure" },
    { value: "other", label: "Other Services" },
  ];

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

  const tactics = useMemo(() => {
    const tac = new Set();
    orgs.forEach((o) => {
      if (Array.isArray(o.tactics_programs)) o.tactics_programs.forEach((t) => tac.add(t));
    });
    return Array.from(tac).sort().map((t) => ({ value: t, label: t }));
  }, [orgs]);

  const toggleSpecialty = (spec) => { setShowResults(true); setSelectedSpecialties((prev) => prev.includes(spec) ? prev.filter((s) => s !== spec) : [...prev, spec]); };
  const toggleGeographyScope = (scope) => { setShowResults(true); setSelectedGeographyScopes((prev) => prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope]); };
  const toggleState = (state) => { setShowResults(true); setSelectedStates((prev) => prev.includes(state) ? prev.filter((s) => s !== state) : [...prev, state]); };
  const toggleConstituency = (con) => { setShowResults(true); setSelectedConstituencies((prev) => prev.includes(con) ? prev.filter((c) => c !== con) : [...prev, con]); };
  const toggleTactic = (tac) => { setShowResults(true); setSelectedTactics((prev) => prev.includes(tac) ? prev.filter((t) => t !== tac) : [...prev, tac]); };

  const filtered = useMemo(() => {
    let result = [...orgs];

    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter(
        (o) =>
          o.org_name?.toLowerCase().includes(q) ||
          o.tagline?.toLowerCase().includes(q) ||
          (Array.isArray(o.tags) && o.tags.some((t) => t.toLowerCase().includes(q))) ||
          (Array.isArray(o.categories) && o.categories.some((c) => c.toLowerCase().includes(q))) ||
          o.primary_location?.toLowerCase().includes(q)
      );
    }

    if (selectedSpecialties.length > 0) {
      result = result.filter((o) =>
        selectedSpecialties.some((spec) => (Array.isArray(o.tags) && o.tags.includes(spec)) || (Array.isArray(o.categories) && o.categories.includes(spec)))
      );
    }
    if (selectedGeographyScopes.length > 0) result = result.filter((o) => selectedGeographyScopes.includes(o.geography_scope));
    if (selectedStates.length > 0) result = result.filter((o) => Array.isArray(o.states_served) && o.states_served.some((s) => selectedStates.includes(s)));
    if (selectedConstituencies.length > 0) result = result.filter((o) => Array.isArray(o.constituencies_served) && o.constituencies_served.some((c) => selectedConstituencies.includes(c)));
    if (selectedTactics.length > 0) result = result.filter((o) => Array.isArray(o.tactics_programs) && o.tactics_programs.some((t) => selectedTactics.includes(t)));
    if (remoteOnly) result = result.filter((o) => o.remote_only);
    if (verifiedOnly) result = result.filter((o) => o.is_verified);
    if (progressiveClientsOnly) result = result.filter((o) => o.progressive_clients_only);
    if (womenOwned) result = result.filter((o) => o.women_owned);
    if (bipocOwned) result = result.filter((o) => o.bipoc_owned);
    if (unionizedWorkforce) result = result.filter((o) => o.unionized_workforce || o.values_union_friendly);

    if (selectedTargetConstituencies.length > 0) result = result.filter((o) => selectedTargetConstituencies.some((val) => Array.isArray(o.target_constituencies) && o.target_constituencies.includes(val)));
    if (selectedProgramTacticFocus.length > 0) result = result.filter((o) => selectedProgramTacticFocus.some((val) => Array.isArray(o.program_tactic_focus) && o.program_tactic_focus.includes(val)));
    if (selectedGeographyRegions.length > 0) result = result.filter((o) => selectedGeographyRegions.some((val) => Array.isArray(o.geography_regions) && o.geography_regions.includes(val)));
    if (selectedOrgValues.length > 0) result = result.filter((o) => selectedOrgValues.some((val) => Array.isArray(o.org_values) && o.org_values.includes(val)));
    if (selectedTrainingFocus.length > 0) result = result.filter((o) => selectedTrainingFocus.some((val) => Array.isArray(o.training_focus) && o.training_focus.includes(val)));
    if (selectedLanguagesServed.length > 0) result = result.filter((o) => selectedLanguagesServed.some((val) => Array.isArray(o.languages_served) && o.languages_served.includes(val)));
    if (selectedHiringStatuses.length > 0) result = result.filter((o) => selectedHiringStatuses.includes(o.hiring_status));
    if (selectedOrgTypes.length > 0) result = result.filter((o) => selectedOrgTypes.includes(o.org_type));

    if (offersFellowships) result = result.filter((o) => o.offers_fellowships);

    // Premium sorting - always prioritize paid members first
    const membershipOrder = { large: 4, medium: 3, small: 2, none: 1 };
    result.sort((a, b) => {
      const aTier = membershipOrder[a.membership_plan] || 0;
      const bTier = membershipOrder[b.membership_plan] || 0;
      if (aTier !== bTier) return bTier - aTier;
      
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
  }, [
    orgs, debouncedSearch, selectedSpecialties, remoteOnly, verifiedOnly, 
    progressiveClientsOnly, womenOwned, bipocOwned, unionizedWorkforce, sortBy,
    selectedTargetConstituencies, selectedProgramTacticFocus, selectedGeographyRegions,
    selectedOrgValues, selectedTrainingFocus, selectedLanguagesServed, selectedHiringStatuses,
    selectedOrgTypes,
    offersFellowships
  ]);

  const activeFilters = [
    selectedSpecialties.length > 0,
    selectedGeographyScopes.length > 0,
    selectedStates.length > 0,
    selectedConstituencies.length > 0,
    selectedTactics.length > 0,
    remoteOnly,
    verifiedOnly,
    progressiveClientsOnly,
    womenOwned,
    bipocOwned,
    unionizedWorkforce,
    selectedTargetConstituencies.length > 0,
    selectedProgramTacticFocus.length > 0,
    selectedGeographyRegions.length > 0,
    selectedOrgValues.length > 0,
    selectedTrainingFocus.length > 0,
    selectedLanguagesServed.length > 0,
    selectedHiringStatuses.length > 0,
    selectedOrgTypes.length > 0,
    offersFellowships,
  ].filter(Boolean).length;

  const resetFilters = () => {
    setSelectedTargetConstituencies([]);
    setSelectedProgramTacticFocus([]);
    setSelectedGeographyRegions([]);
    setSelectedOrgValues([]);
    setSelectedTrainingFocus([]);
    setSelectedLanguagesServed([]);
    setSelectedHiringStatuses([]);
    setSelectedOrgTypes([]);
    setOffersFellowships(false);
    setSelectedSpecialties([]);
    setSelectedGeographyScopes([]);
    setSelectedStates([]);
    setSelectedConstituencies([]);
    setSelectedTactics([]);
    setRemoteOnly(false);
    setVerifiedOnly(false);
    setProgressiveClientsOnly(false);
    setWomenOwned(false);
    setBipocOwned(false);
    setUnionizedWorkforce(false);
  };

  const toggleCompare = (orgId) => {
    setCompareList((prev) =>
      prev.includes(orgId) ? prev.filter((id) => id !== orgId) : [...prev, orgId]
    );
  };

  const goToCompare = () => {
    navigate(createPageUrl("ConsultantCompare") + `?ids=${compareList.join(",")}`);
  };

  const selectedVendors = orgs.filter((org) => compareList.includes(org.id));

  const handleSelectCategory = (orgType) => {
    resetFilters();
    if (orgType) toggleOrgType(orgType);
    setShowResults(true);
  };

  // Show category landing if no active filters, no search, and user hasn't browsed yet
  const isLandingView = !showResults && !debouncedSearch && activeFilters === 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Hero Section */}
      <div className="relative bg-slate-900 rounded-3xl overflow-hidden mb-12 p-8 md:p-12 lg:p-16 shadow-2xl">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&amp;w=2070&amp;auto=format&amp;fit=crop" alt="Background" className="w-full h-full object-cover opacity-20 mix-blend-overlay" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/90 to-transparent" />
        </div>
        
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white text-xs font-semibold mb-6 backdrop-blur-md">
            <Scale className="w-4 h-4 text-[#12ccf7]" />
            Consultant &amp; Vendor Directory
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight mb-6 leading-tight">
            Find the right <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#12ccf7] to-[#bffa30]">partners</span> for your next campaign.
          </h1>
          
          <p className="text-lg text-slate-300 mb-8 max-w-2xl leading-relaxed">
            Discover trusted consultants, firms, technology, products, and services for campaigns, advocacy organizations, unions, and progressive institutions.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link to={createPageUrl("WhyListYourOrg")}>
              <Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full h-12 px-8 font-bold text-sm tracking-wider uppercase w-full sm:w-auto shadow-[0_0_20px_rgba(18,204,247,0.3)]">
                List Your Firm
              </Button>
            </Link>
            <Button onClick={() => window.scrollTo({ top: 600, behavior: "smooth" })} variant="outline" className="bg-transparent border-white/20 text-white hover:bg-white/10 rounded-full h-12 px-8 font-bold text-sm tracking-wider uppercase w-full sm:w-auto">
              Browse Directory
            </Button>
          </div>
        </div>
      </div>

      {/* Search + Sort */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); if (e.target.value) setShowResults(true); }}
            placeholder="Search by firm, service, tool, issue, or location..."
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
      {isLandingView && <ConsultantCategoryGrid onSelectCategory={handleSelectCategory} />}

      {/* Back to categories */}
      {!isLandingView && (
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => { resetFilters(); setShowResults(false); setSearch(""); }}
            className="flex items-center gap-1.5 text-sm text-black/50 hover:text-black transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to categories
          </button>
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
      )}

      {/* Main Content with Sidebar */}
      <div className={`flex flex-col lg:flex-row gap-6 ${isLandingView ? "hidden" : ""}`}>
        <FilterSidebar
          orgTypes={availableOrgTypes}
          targetConstituencies={availableTargetConstituencies}
          programTacticFocus={availableProgramTacticFocus}
          geographyRegions={availableGeographyRegions}
          orgValues={availableOrgValues}
          trainingFocus={availableTrainingFocus}
          languagesServed={availableLanguagesServed}
          hiringStatuses={availableHiringStatuses}
          
          selectedOrgTypes={selectedOrgTypes}
          selectedTargetConstituencies={selectedTargetConstituencies}
          selectedProgramTacticFocus={selectedProgramTacticFocus}
          selectedGeographyRegions={selectedGeographyRegions}
          selectedOrgValues={selectedOrgValues}
          selectedTrainingFocus={selectedTrainingFocus}
          selectedLanguagesServed={selectedLanguagesServed}
          selectedHiringStatuses={selectedHiringStatuses}

          showPoliticalFilters={false}
          offersFellowships={offersFellowships}

          onOrgTypeChange={toggleOrgType}
          onTargetConstituencyChange={toggleTargetConstituency}
          onProgramTacticFocusChange={toggleProgramTacticFocus}
          onGeographyRegionChange={toggleGeographyRegion}
          onOrgValueChange={toggleOrgValue}
          onTrainingFocusChange={toggleTrainingFocus}
          onLanguageServedChange={toggleLanguageServed}
          onHiringStatusChange={toggleHiringStatus}
          

          onOffersFellowshipsChange={setOffersFellowships}

          sizes={[]}
          specialties={availableSpecialties}
          geographyScopes={geographyScopes}
          states={statesServed}
          constituencies={constituencies}
          tactics={tactics}
          selectedSizes={[]}
          selectedSpecialties={selectedSpecialties}
          selectedGeographyScopes={selectedGeographyScopes}
          selectedStates={selectedStates}
          selectedConstituencies={selectedConstituencies}
          selectedTactics={selectedTactics}
          verifiedOnly={verifiedOnly}
          progressiveClientsOnly={progressiveClientsOnly}
          womenOwned={womenOwned}
          bipocOwned={bipocOwned}
          unionizedWorkforce={unionizedWorkforce}
          onSizeChange={() => {}}
          onSpecialtyChange={toggleSpecialty}
          onGeographyScopeChange={toggleGeographyScope}
          onStateChange={toggleState}
          onConstituencyChange={toggleConstituency}
          onTacticChange={toggleTactic}
          onVerifiedChange={setVerifiedOnly}
          onProgressiveClientsChange={setProgressiveClientsOnly}
          onWomenOwnedChange={setWomenOwned}
          onBipocOwnedChange={setBipocOwned}
          onUnionizedWorkforceChange={setUnionizedWorkforce}
          onReset={resetFilters}
          activeFiltersCount={activeFilters}
        />

        {/* Results */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs text-black/40">{filtered.length} consultant{filtered.length !== 1 ? "s" : ""}/vendor{filtered.length !== 1 ? "s" : ""}</p>
            {compareList.length > 0 && (
              <p className="text-xs text-[#144fd9] font-medium">
                {compareList.length} selected for comparison
              </p>
            )}
          </div>

          {/* Hiring CTA */}
          <div className="mb-6 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-sm text-slate-900">Is your organization also hiring?</h3>
              <p className="text-xs text-slate-500 mt-1">Reach thousands of progressive professionals by posting your open roles on our job board.</p>
            </div>
            <Link to={createPageUrl("JobProducts")} className="shrink-0">
              <Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full text-xs font-bold uppercase tracking-wider px-5 shadow-sm">
                Post a Job
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="border border-black/8 rounded-2xl h-52 animate-pulse bg-black/[0.02]" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <Building2 className="w-12 h-12 text-black/10 mx-auto" />
              <p className="mt-4 text-black/40">No consultants or vendors found matching your criteria.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filtered.map((org) => (
                <div key={org.id} className="relative">
                  <div className="absolute top-3 left-3 z-30">
                    <Checkbox
                      checked={compareList.includes(org.id)}
                      onCheckedChange={() => toggleCompare(org.id)}
                      className="bg-white border-2 border-black/20 data-[state=checked]:bg-[#144fd9] data-[state=checked]:border-[#144fd9] w-5 h-5"
                    />
                  </div>
                  <OrgCard org={org} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Compare Bar */}
      {compareList.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in slide-in-from-bottom-8 fade-in duration-300">
          <div className="bg-slate-900 text-white rounded-full shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)] px-3 py-3 pr-5 flex items-center gap-5 border border-white/10 backdrop-blur-md">
            <div className="bg-white/10 p-2.5 rounded-full flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col shrink-0 min-w-[140px]">
              <span className="font-bold text-sm leading-tight">
                {compareList.length} Vendor{compareList.length !== 1 ? "s" : ""} Selected
              </span>
              <span className="text-xs text-white/60">Ready to evaluate</span>
            </div>
            
            <div className="flex items-center gap-2 shrink-0 border-l border-white/10 pl-5">
              <Button
                onClick={goToCompare}
                disabled={compareList.length < 2}
                variant="outline"
                className="bg-transparent text-white border-white/20 hover:bg-white/10 rounded-full"
              >
                Compare Side-by-Side
              </Button>
              <Button
                onClick={() => setRfpDialogOpen(true)}
                className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full shadow-[0_0_20px_rgba(18,204,247,0.3)] font-semibold"
              >
                Request Proposals
              </Button>
            </div>
            
            <button
              onClick={() => setCompareList([])}
              className="p-2 ml-2 hover:bg-white/10 rounded-full transition-colors shrink-0 text-white/50 hover:text-white"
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