import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { createPageUrl } from "../utils";
import { getMemberUrl } from "../utils/profileUrls";
import { Search, MapPin, SlidersHorizontal, Zap, Briefcase, ShieldCheck, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { calculateProfileCompletion } from "../utils/profileCompletion";
import PeopleMap from "@/components/people/PeopleMap";
import DirectoryOnboardingWizard from "../components/directory/DirectoryOnboardingWizard";

const INDUSTRY_LABELS = {
  political_campaigns: "Political Campaigns",
  advocacy_nonprofit: "Advocacy & Nonprofit",
  government: "Government",
  political_tech_data: "Political Tech / Data",
  communications_media: "Communications & Media",
  fundraising_development: "Fundraising & Development",
  organizing_field: "Organizing & Field",
  policy_research: "Policy & Research",
  legal_compliance: "Legal & Compliance",
  creative_design: "Creative & Design",
  consulting: "Consulting",
  labor_unions: "Labor Unions",
  other: "Other",
};

const VALUES_FILTERS = [
  { key: "values_pro_democracy", label: "Pro-Democracy" },
  { key: "values_reproductive_freedom", label: "Reproductive Freedom" },
  { key: "values_union_friendly", label: "Union-Friendly" },
  { key: "values_climate_action", label: "Climate Action" },
  { key: "values_racial_justice", label: "Racial Justice" },
  { key: "values_gender_equity", label: "Gender Equity" },
];

export default function People() {
  const [user, setUser] = useState(null);
  const [myProfile, setMyProfile] = useState(undefined);
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [districtFilter, setDistrictFilter] = useState("");
  const [skillFilter, setSkillFilter] = useState("");
  const [employerFilter, setEmployerFilter] = useState("");
  const [industryFilter, setIndustryFilter] = useState("");
  const [opportunityFilter, setOpportunityFilter] = useState("");
  const [activeValues, setActiveValues] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return;
      const me = await base44.auth.me();
      setUser(me);
      // Check by primary email first, then by alternate_emails
      let mp = await base44.entities.MemberProfile.filter({ user_email: me.email, status: "approved" });
      if (!mp[0]) {
        // Try finding profile where this email is listed as an alternate email
        const allProfiles = await base44.entities.MemberProfile.filter({ status: "approved" });
        const match = allProfiles.find(p => p.alternate_emails?.includes(me.email));
        if (match) mp = [match];
      }
      setMyProfile(mp[0] || null);
    })();
  }, []);

  const { data: members = [], isLoading } = useQuery({
    queryKey: ["approved-members"],
    queryFn: () => base44.entities.MemberProfile.filter({ status: "approved" }, "-created_date", 200),
    enabled: true,
  });

  const { data: allBadges = [] } = useQuery({
    queryKey: ["all-badges"],
    queryFn: () => base44.entities.Badge.list(),
    enabled: true,
  });

  const { data: workRelationships = [] } = useQuery({
    queryKey: ["people-work-relationships"],
    queryFn: () => base44.entities.PersonOrganizationRelationship.filter({ is_public: true }, "-is_current", 1000),
    enabled: true,
  });

  const relationshipsByEmail = useMemo(() => {
    const map = new Map();
    workRelationships.forEach((rel) => {
      if (!rel.person_email) return;
      if (!map.has(rel.person_email)) map.set(rel.person_email, []);
      map.get(rel.person_email).push(rel);
    });
    return map;
  }, [workRelationships]);

  const { data: advisors = [] } = useQuery({
    queryKey: ["approved-advisors"],
    queryFn: () => base44.entities.AdvisorProfile.filter({ status: "approved" }, "-created_date", 500),
    enabled: true,
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const viewMode = searchParams.get("tab") || "all";

  const toggleValue = (key) => {
    setActiveValues((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);
  };

  const filtered = useMemo(() => {
    let result = [...members];
    if (viewMode === "advisors") {
      const advisorEmails = new Set(advisors.map((a) => a.user_email));
      result = result.filter((m) => advisorEmails.has(m.user_email));
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((m) => {
        const relationships = relationshipsByEmail.get(m.user_email) || [];
        return m.full_name?.toLowerCase().includes(q) ||
          m.current_title?.toLowerCase().includes(q) ||
          m.current_employer?.toLowerCase().includes(q) ||
          relationships.some((rel) => rel.title?.toLowerCase().includes(q) || rel.org_name?.toLowerCase().includes(q) || rel.relationship_type?.toLowerCase().includes(q)) ||
          m.location?.toLowerCase().includes(q) ||
          m.skills?.some((s) => s.toLowerCase().includes(q)) ||
          m.political_skills?.some((s) => s.toLowerCase().includes(q)) ||
          m.expertise_tags?.some((s) => s.toLowerCase().includes(q)) ||
          m.interest_tags?.some((s) => s.toLowerCase().includes(q));
      });
    }
    if (locationFilter.trim()) {
      const loc = locationFilter.toLowerCase();
      result = result.filter((m) => m.location?.toLowerCase().includes(loc));
    }
    if (districtFilter.trim()) {
      const q = districtFilter.toLowerCase();
      result = result.filter((m) => m.congressional_district?.toLowerCase().includes(q));
    }
    if (skillFilter.trim()) {
      const q = skillFilter.toLowerCase();
      result = result.filter((m) => 
        m.skills?.some((s) => s.toLowerCase().includes(q)) || 
        m.political_skills?.some((s) => s.toLowerCase().includes(q))
      );
    }
    if (employerFilter.trim()) {
      const q = employerFilter.toLowerCase();
      result = result.filter((m) => {
        const relationships = relationshipsByEmail.get(m.user_email) || [];
        return m.current_employer?.toLowerCase().includes(q) || relationships.some((rel) => rel.org_name?.toLowerCase().includes(q));
      });
    }
    if (industryFilter) {
      result = result.filter((m) => m.industry === industryFilter);
    }
    if (opportunityFilter === "open_to_work") {
      result = result.filter((m) => m.open_to_work || m.here_to?.includes("job_opportunities"));
    } else if (opportunityFilter === "hiring") {
      result = result.filter((m) => m.open_to_hiring || m.here_to?.includes("hiring_talent"));
    } else if (opportunityFilter === "networking") {
      result = result.filter((m) => m.here_to?.includes("networking"));
    } else if (opportunityFilter === "verified_org") {
      result = result.filter((m) => (relationshipsByEmail.get(m.user_email) || []).some((rel) => rel.is_current && rel.is_verified));
    }
    if (activeValues.length > 0) {
      result = result.filter((m) => activeValues.every((v) => m[v]));
    }
    return result;
  }, [members, search, locationFilter, skillFilter, employerFilter, industryFilter, opportunityFilter, activeValues, viewMode, advisors, relationshipsByEmail]);

  const activeFilterCount = [
    locationFilter.trim() !== "", 
    districtFilter.trim() !== "", 
    skillFilter.trim() !== "", 
    employerFilter.trim() !== "",
    industryFilter !== "",
    opportunityFilter !== "",
    activeValues.length > 0
  ].filter(Boolean).length;

  const resetFilters = () => {
    setLocationFilter("");
    setDistrictFilter("");
    setSkillFilter("");
    setEmployerFilter("");
    setIndustryFilter("");
    setOpportunityFilter("");
    setActiveValues([]);
  };

  // Gate unapproved members
  if (user && myProfile === undefined) {
    return <div className="flex items-center justify-center min-h-[50vh]"><div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" /></div>;
  }

  if (user && !myProfile) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold mb-2">Members Only</h2>
        <p className="text-black/50 mb-6">You need an approved member profile to browse the community directory.</p>
        <Link to={createPageUrl("MemberProfileEdit")}>
          <Button className="bg-black text-white rounded-full">Create Your Profile</Button>
        </Link>
      </div>
    );
  }

  const completionData = myProfile ? calculateProfileCompletion(myProfile) : { score: 0, missing: [] };

  if (user && myProfile && completionData.score < 100 && user?.role !== 'admin') {
    return <DirectoryOnboardingWizard profile={myProfile} completionData={completionData} onComplete={() => window.location.reload()} />;
  }

  return (
    <div className="min-h-screen bg-[#f7f4ef]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#144fd9] mb-2">GAIN Network</p>
            <h1 className="text-3xl md:text-4xl font-semibold tracking-[-0.03em]">People</h1>
            <p className="text-black/50 text-sm mt-2">Find progressive professionals by role, organization, skills, geography, and availability.</p>
          </div>
          <Link to={createPageUrl("MemberProfileEdit")}>
            <Button variant="outline" className="rounded-full bg-white">Edit My Profile</Button>
          </Link>
        </div>

        <div className="bg-[#fbf7f1] border border-[#ddd6cc] rounded-[22px] p-4 md:p-5 mb-7 shadow-sm">
          <div className="flex flex-col xl:flex-row gap-4 xl:items-center xl:justify-between">
            <div className="flex flex-col md:flex-row gap-3 flex-1">
              <div className="relative flex-[1.4] min-w-[260px]">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search people, roles, organizations, skills..." className="pl-11 h-[50px] bg-white border-[#ddd6cc] rounded-xl" />
              </div>
              <select value={opportunityFilter} onChange={(e) => setOpportunityFilter(e.target.value)} className="h-[50px] w-full md:w-[210px] bg-white border border-[#ddd6cc] rounded-xl px-3 text-sm focus:outline-none">
                <option value="">All people</option>
                <option value="open_to_work">Open to Work</option>
                <option value="hiring">Hiring</option>
                <option value="networking">Open to Networking</option>
                <option value="verified_org">Verified Organization Role</option>
              </select>
              <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="h-[50px] rounded-xl bg-white border-[#ddd6cc] flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4" /> Advanced Filters
                {activeFilterCount > 0 && <span className="bg-black text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center">{activeFilterCount}</span>}
              </Button>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="text-sm text-slate-500 mr-1"><span className="font-semibold text-slate-900">{filtered.length}</span> people</div>
              <button onClick={() => setSearchParams({})} className={`px-4 py-2 rounded-full text-sm font-semibold border ${viewMode === "all" ? "bg-black text-white border-black" : "bg-white border-[#ddd6cc] text-slate-600"}`}>All</button>
              <button onClick={() => setSearchParams({ tab: "advisors" })} className={`px-4 py-2 rounded-full text-sm font-semibold border ${viewMode === "advisors" ? "bg-black text-white border-black" : "bg-white border-[#ddd6cc] text-slate-600"}`}>Advisors</button>
              <button onClick={() => setSearchParams({ tab: "map" })} className={`px-4 py-2 rounded-full text-sm font-semibold border ${viewMode === "map" ? "bg-black text-white border-black" : "bg-white border-[#ddd6cc] text-slate-600"}`}>Map</button>
            </div>
          </div>
        </div>

      {showFilters && (
        <div className="border border-black/10 rounded-xl p-5 mb-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="text-xs font-semibold text-black/50 uppercase tracking-wider block mb-2">Location</label>
              <Input
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                placeholder="e.g. New York, Texas..."
                className="bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-black/50 uppercase tracking-wider block mb-2">District</label>
              <Input
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                placeholder="e.g. NY-14"
                className="bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-black/50 uppercase tracking-wider block mb-2">Skill</label>
              <Input
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                placeholder="e.g. Data, Field Organizing..."
                className="bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-black/50 uppercase tracking-wider block mb-2">Employer / Organization</label>
              <Input
                value={employerFilter}
                onChange={(e) => setEmployerFilter(e.target.value)}
                placeholder="e.g. DNC, ACLU..."
                className="bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-black/50 uppercase tracking-wider block mb-2">Industry</label>
              <select
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                className="w-full bg-white border border-black/10 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-black/30"
              >
                <option value="">All Industries</option>
                {Object.entries(INDUSTRY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
          </div>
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
          {activeFilterCount > 0 && (
            <button onClick={resetFilters} className="text-sm text-red-500 hover:text-red-700">
              Clear all filters
            </button>
          )}
        </div>
      )}

      <p className="text-xs text-black/40 mb-4">{filtered.length} member{filtered.length !== 1 ? "s" : ""}</p>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="border border-black/8 rounded-xl p-5 animate-pulse">
              <div className="flex gap-3"><div className="w-12 h-12 rounded-full bg-black/5" /><div className="flex-1 space-y-2"><div className="h-4 bg-black/5 rounded w-2/3" /><div className="h-3 bg-black/5 rounded w-1/2" /></div></div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-black/30">No members found.</div>
      ) : viewMode === "map" ? (
        <PeopleMap members={filtered} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((member) => {
            const isMe = user && (user.email === member.user_email || member.alternate_emails?.includes(user.email));
            const completion = isMe ? calculateProfileCompletion(member).score : null;
            const memberBadges = allBadges.filter(b => b.user_email === member.user_email);
            const memberRelationships = relationshipsByEmail.get(member.user_email) || [];
            const currentRelationships = memberRelationships.filter((rel) => rel.is_current).slice(0, 2);
            const isFounder = member.user_email === "amy@gainpower.org" || member.user_email === "amy@apcampaigns.com" || member.alternate_emails?.includes("amy@gainpower.org");
            return (
            <Link key={member.id} to={getMemberUrl(member)}>
              <div className="border border-black/8 rounded-xl p-5 hover:border-black/20 hover:shadow-sm transition-all cursor-pointer h-full">
                <div className="flex gap-3 items-start">
                  <div className="relative shrink-0 mb-1">
                    <div className={`w-12 h-12 rounded-full bg-black/5 overflow-hidden flex items-center justify-center relative z-10 border-2 ${isFounder ? 'border-[#bffa30] shadow-[0_0_10px_rgba(191,250,48,0.5)]' : 'border-white'}`}>
                      {member.headshot
                        ? <img src={member.headshot} alt={member.full_name} className="w-full h-full object-cover" />
                        : <span className="text-lg font-bold text-black/15">{member.full_name?.[0]}</span>}
                    </div>
                    {isMe && completion !== null && (
                      <svg className="absolute inset-0 w-12 h-12 -rotate-90 z-0" style={{ transform: "scale(1.15) rotate(-90deg)", top: 0, left: 0 }}>
                        <circle cx="24" cy="24" r="22" fill="none" stroke="#e5e7eb" strokeWidth="2" />
                        <circle cx="24" cy="24" r="22" fill="none" stroke="#144fd9" strokeWidth="2" strokeDasharray="138" strokeDashoffset={138 - (138 * completion) / 100} className="transition-all duration-1000" />
                      </svg>
                    )}
                    {(() => {
                      const isWork = member.open_to_work || member.here_to?.includes("job_opportunities");
                      const isHiring = member.open_to_hiring || member.here_to?.includes("hiring_talent");
                      const isNetworking = member.here_to?.includes("networking");
                      
                      if (isWork) return (
                        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 z-20 bg-[#00bf63] text-white text-[7px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded shadow-sm border border-white whitespace-nowrap">Open to Work</div>
                      );
                      if (isHiring) return (
                        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 z-20 bg-[#eb00b0] text-white text-[7px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded shadow-sm border border-white whitespace-nowrap">Hiring</div>
                      );
                      if (isNetworking) return (
                        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 z-20 bg-[#12ccf7] text-white text-[7px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded shadow-sm border border-white whitespace-nowrap">Networking</div>
                      );
                      return null;
                    })()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="font-semibold text-sm truncate">{member.full_name}</p>
                      {isFounder && (
                        <span className="bg-gradient-to-r from-[#12ccf7] to-[#eb00b0] text-white text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-full shadow-sm flex items-center gap-1 shrink-0">
                          <Zap className="w-2.5 h-2.5 text-[#bffa30]" /> Founder
                        </span>
                      )}
                      {memberBadges.length > 0 && (
                        <span className="text-[9px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded-full border border-amber-200">
                          {memberBadges.length} 🏅
                        </span>
                      )}
                    </div>
                    {member.pronouns && <span className="text-[10px] text-black/30">{member.pronouns}</span>}
                    {member.current_title && (
                      <p className="text-xs text-black/50 truncate mt-0.5">
                        {member.current_title}{member.current_employer ? ` · ${member.current_employer}` : ""}
                      </p>
                    )}
                    {currentRelationships.length > 0 && (
                      <div className="mt-1 space-y-0.5">
                        {currentRelationships.map((rel) => (
                          <p key={rel.id} className="text-[10px] text-black/45 truncate">
                            {rel.title} · {rel.org_name}{rel.is_verified ? " ✓" : ""}
                          </p>
                        ))}
                      </div>
                    )}
                    {member.location && (
                      <p className="flex items-center gap-1 text-[10px] text-black/30 mt-1">
                        <MapPin className="w-2.5 h-2.5" /> {member.location}
                      </p>
                    )}
                  </div>
                </div>
                {member.industry && (
                  <span className="inline-block mt-2 text-[10px] font-medium bg-[#144fd9]/10 text-[#144fd9] px-2 py-0.5 rounded-full">
                    {INDUSTRY_LABELS[member.industry] || member.industry}
                  </span>
                )}
                {member.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {member.skills.slice(0, 3).map((s) => (
                      <span key={s} className="text-[10px] bg-black/5 px-2 py-0.5 rounded-full">{s}</span>
                    ))}
                    {member.skills.length > 3 && <span className="text-[10px] text-black/30">+{member.skills.length - 3}</span>}
                  </div>
                )}
                {member.expertise_tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {member.expertise_tags.slice(0, 2).map((t) => (
                      <span key={t} className="text-[10px] bg-[#12ccf7]/10 text-[#12ccf7] px-2 py-0.5 rounded-full">{t}</span>
                    ))}
                    {member.expertise_tags.length > 2 && <span className="text-[10px] text-black/30">+{member.expertise_tags.length - 2}</span>}
                  </div>
                )}
                {activeValues.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {VALUES_FILTERS.filter(({ key }) => member[key] && activeValues.includes(key)).map(({ key, label }) => (
                      <span key={key} className="text-[10px] bg-[#12ccf7]/10 text-[#12ccf7] px-2 py-0.5 rounded-full font-medium">{label}</span>
                    ))}
                  </div>
                )}
              </div>
            </Link>
          );
          })}
        </div>
      )}
    </div>
  );
}