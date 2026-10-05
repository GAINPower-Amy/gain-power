import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { createPageUrl } from "../utils";
import { getMemberUrl } from "../utils/profileUrls";
import { Search, MapPin, SlidersHorizontal, Zap, Briefcase, ShieldCheck, Users, Sparkles } from "lucide-react";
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
      const mine = await base44.functions.invoke('getMyMemberProfile', {});
      const profile = (mine?.data || mine)?.profile || null;
      setMyProfile(profile?.status === 'approved' ? profile : null);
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

  // Approved advisors are now an embedded attribute of MemberProfile
  // (is_advisor + advisor_status === 'approved'), not a standalone entity.
  const [searchParams, setSearchParams] = useSearchParams();
  const viewMode = searchParams.get("tab") || "all";

  const toggleValue = (key) => {
    setActiveValues((prev) => prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]);
  };

  const filtered = useMemo(() => {
    let result = [...members];
    if (viewMode === "advisors") {
      result = result.filter(
        (m) => m.is_advisor === true && m.advisor_status === "approved"
      );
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
  }, [members, search, locationFilter, skillFilter, employerFilter, industryFilter, opportunityFilter, activeValues, viewMode, relationshipsByEmail]);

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

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="border border-[#ded8cf] rounded-[22px] h-[360px] animate-pulse bg-white" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-black/30 bg-white rounded-[22px] border border-[#ded8cf]">No members found.</div>
      ) : viewMode === "map" ? (
        <div className="bg-white border border-[#ded8cf] rounded-[22px] p-3"><PeopleMap members={filtered} /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((member) => {
            const isMe = user && (user.email === member.user_email || member.alternate_emails?.includes(user.email));
            const completion = isMe ? calculateProfileCompletion(member).score : null;
            const memberBadges = allBadges.filter(b => b.user_email === member.user_email);
            const memberRelationships = relationshipsByEmail.get(member.user_email) || [];
            const currentRelationships = memberRelationships.filter((rel) => rel.is_current).slice(0, 2);
            const isFounder = member.user_email === "amy@gainpower.org" || member.user_email === "amy@apcampaigns.com" || member.alternate_emails?.includes("amy@gainpower.org");
            const verifiedCurrent = currentRelationships.filter((rel) => rel.is_verified);
            const isWork = member.open_to_work || member.here_to?.includes("job_opportunities");
            const isHiring = member.open_to_hiring || member.here_to?.includes("hiring_talent");
            const isNetworking = member.here_to?.includes("networking");
            const isAdvisor = member.is_advisor === true && member.advisor_status === "approved";
            return (
              <Link key={member.id} to={getMemberUrl(member)} className="group">
                <article className="bg-white border border-[#ded8cf] rounded-[22px] p-6 hover:shadow-[0_10px_28px_rgba(30,25,20,0.10)] hover:-translate-y-0.5 transition-all duration-200 h-full flex flex-col">
                  <div className="flex items-start gap-4">
                    <div className="relative shrink-0">
                      <div className={`w-20 h-20 rounded-2xl bg-[#eee9e1] overflow-hidden flex items-center justify-center border ${isFounder ? "border-[#bffa30]" : "border-[#e4dfd7]"}`}>
                        {member.headshot ? <img src={member.headshot} alt={member.full_name} className="w-full h-full object-cover" /> : <span className="text-2xl font-bold text-black/15">{member.full_name?.[0]}</span>}
                      </div>
                      {isMe && completion !== null && <span className="absolute -bottom-2 -right-2 bg-white border border-[#ded8cf] rounded-full text-[10px] font-semibold px-2 py-1 shadow-sm">{completion}%</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-serif text-[24px] leading-tight font-semibold tracking-[-0.02em] group-hover:text-[#144fd9] transition-colors">{member.full_name}</h2>
                        {verifiedCurrent.length > 0 && <ShieldCheck className="w-4 h-4 text-[#144fd9]" />}
                      </div>
                      {member.pronouns && <div className="text-xs text-black/35 mt-0.5">{member.pronouns}</div>}
                      {member.current_title && <p className="text-sm text-slate-600 mt-2 line-clamp-2">{member.current_title}{member.current_employer ? ` at ${member.current_employer}` : ""}</p>}
                      {member.location && <p className="flex items-center gap-1.5 text-xs text-slate-400 mt-2"><MapPin className="w-3.5 h-3.5" />{member.location}</p>}
                    </div>
                  </div>

                  {(isWork || isHiring || isNetworking || isFounder || isAdvisor) && (
                    <div className="flex flex-wrap gap-2 mt-5">
                      {isAdvisor && <span className="inline-flex items-center gap-1 rounded-full bg-[#f3eaff] text-[#5b21b6] border border-[#e9d8ff] px-2.5 py-1 text-[11px] font-semibold" title={member.advisor_bio || "Advisor"}><Sparkles className="w-3 h-3" /> {member.advisor_type === "paid_coach" ? "Professional Coach" : "Career Advisor"}</span>}
                      {isWork && <span className="inline-flex items-center gap-1 rounded-full bg-[#eef7d5] text-[#35520b] border border-[#dcecb2] px-2.5 py-1 text-[11px] font-semibold"><Briefcase className="w-3 h-3" /> Open to Work</span>}
                      {isHiring && <span className="rounded-full bg-[#ffe6f7] text-[#a00078] border border-[#ffc9ec] px-2.5 py-1 text-[11px] font-semibold">Hiring</span>}
                      {isNetworking && <span className="inline-flex items-center gap-1 rounded-full bg-[#e9f8fc] text-[#12677b] border border-[#caedf5] px-2.5 py-1 text-[11px] font-semibold"><Users className="w-3 h-3" /> Networking</span>}
                      {isFounder && <span className="inline-flex items-center gap-1 rounded-full bg-black text-white px-2.5 py-1 text-[11px] font-semibold"><Zap className="w-3 h-3" /> GAIN Founder</span>}
                    </div>
                  )}

                  {currentRelationships.length > 0 && (
                    <div className="mt-5 space-y-2">
                      {currentRelationships.map((rel) => (
                        <div key={rel.id} className="flex items-center justify-between gap-3 text-sm">
                          <div className="min-w-0"><span className="font-medium text-slate-800">{rel.title}</span><span className="text-slate-400"> · {rel.org_name}</span></div>
                          {rel.is_verified && <span className="text-[10px] font-semibold text-[#144fd9] shrink-0">Verified</span>}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 mt-5">
                    {member.industry && <span className="text-[11px] font-medium bg-[#edf3ff] text-[#144fd9] px-2.5 py-1 rounded-lg">{INDUSTRY_LABELS[member.industry] || member.industry}</span>}
                    {(member.expertise_tags || []).slice(0, 3).map((tag) => <span key={tag} className="text-[11px] bg-[#f0ede8] text-[#545b61] px-2.5 py-1 rounded-lg">{tag}</span>)}
                    {(!member.expertise_tags?.length ? member.skills || [] : []).slice(0, 3).map((tag) => <span key={tag} className="text-[11px] bg-[#f0ede8] text-[#545b61] px-2.5 py-1 rounded-lg">{tag}</span>)}
                  </div>

                  <div className="mt-auto pt-5 border-t border-black/[0.06] mt-6 flex items-center justify-between text-xs text-slate-400">
                    <span>{verifiedCurrent.length > 0 ? `${verifiedCurrent.length} verified role${verifiedCurrent.length === 1 ? "" : "s"}` : memberBadges.length > 0 ? `${memberBadges.length} badge${memberBadges.length === 1 ? "" : "s"}` : "GAIN member"}</span>
                    <span className="font-semibold text-slate-800 group-hover:text-[#144fd9]">View Profile →</span>
                  </div>
                </article>
              </Link>
            );
          })}
        </div>
      )}
      </div>
    </div>
  );
}