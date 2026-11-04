import React, { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Briefcase, MapPin, ExternalLink, Search, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, Link } from "react-router-dom";
import { useAuthAction } from "@/hooks/useAuthAction";
import { createPageUrl } from "../utils";
import { publicList } from "@/lib/publicContent";
import { jobApplyLink } from "@/lib/jobApplyLink";

import JobAlertModal from "../components/jobs/JobAlertModal";
import JobFilterSidebar from "../components/jobs/JobFilterSidebar";
import { Bell, X } from "lucide-react";
import AdBanner from "@/components/shared/AdBanner";

const LOCATION_COLORS = {
  remote: "bg-green-50 text-green-700 border-green-200",
  hybrid: "bg-blue-50 text-blue-700 border-blue-200",
  on_site: "bg-orange-50 text-orange-700 border-orange-200",
};
const LOCATION_LABELS = { remote: "Remote", hybrid: "Hybrid", on_site: "On-Site" };

function JobCard({ job }) {
  const navigate = useNavigate();
  const requireAuth = useAuthAction();
  // Sanitized: only http(s), safe relative paths, or a valid mailto address survive,
  // so a stored javascript:/data: value can never reach window.open().
  const applyUrl = jobApplyLink(job.external_url || job.how_to_apply);
  const jobLink = `/job/${job.slug || job.id}`;
  const isPromoted = Boolean(job.boosted_until && new Date(job.boosted_until) > new Date());
  const isHighlight = Boolean(job.featured || isPromoted);

  const handleClick = (e) => {
    if (e.target.closest('a') || e.target.closest('button')) return;
    navigate(jobLink);
  };

  return (
    <div
      onClick={handleClick}
      className={`group relative bg-white rounded-2xl p-5 flex flex-col gap-4 cursor-pointer transition-all duration-200 border ${
        isHighlight
          ? 'border-amber-300/80 shadow-sm hover:shadow-md hover:-translate-y-0.5'
          : 'border-black/[0.07] hover:border-black/15 hover:shadow-md hover:-translate-y-0.5'
      }`}
    >
      <div className="flex items-start gap-3.5">
        <div className="w-12 h-12 rounded-xl border border-black/[0.07] shrink-0 bg-[#12ccf7]/[0.08] flex items-center justify-center overflow-hidden">
          {job.org_logo || job.share_image ? (
            <img
              src={job.org_logo || job.share_image}
              alt={job.org_name || "Company Logo"}
              className="w-full h-full object-contain p-1.5"
            />
          ) : (
            <span className="text-lg font-black text-[#144fd9] uppercase">
              {(job.org_name || "C").charAt(0)}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-[15px] leading-snug line-clamp-2 group-hover:text-[#144fd9] transition-colors">
            <Link to={jobLink} className="hover:underline decoration-[#12ccf7] underline-offset-2">{job.title}</Link>
          </h3>
          {job.org_name && <p className="text-xs text-black/50 mt-1">{job.org_name}</p>}
        </div>
        {(job.featured || isPromoted) && (
          <div className="flex flex-col items-end gap-1 shrink-0" aria-label="Job placement labels">
            {isPromoted && (
              <span className="text-[9px] font-bold text-black bg-black/5 border border-black/10 px-2 py-0.5 rounded-full uppercase tracking-wide">
                Promoted
              </span>
            )}
            {job.featured && !isPromoted && (
              <span className="text-[9px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full uppercase tracking-wide">
                Featured
              </span>
            )}
          </div>
        )}
      </div>

      {(job.location_type || job.location_text || job.employment_type) && (
        <div className="flex flex-wrap gap-2 items-center">
          {job.location_type && (
            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${LOCATION_COLORS[job.location_type] || "bg-gray-50 text-gray-600 border-gray-200"}`}>
              {LOCATION_LABELS[job.location_type] || job.location_type}
            </span>
          )}
          {job.employment_type && (
            <span className="text-[10px] text-black/45 capitalize font-medium">{job.employment_type.replace("_", " ")}</span>
          )}
          {job.location_text && (
            <span className="text-[10px] text-black/40 flex items-center gap-1">
              <MapPin className="w-3 h-3" />{job.location_text}
            </span>
          )}
        </div>
      )}

      {job.compensation_range && <p className="text-xs font-semibold text-black/70">{job.compensation_range}</p>}
      {job.description && <p className="text-xs text-black/50 line-clamp-2 leading-relaxed">{job.description.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()}</p>}

      <div className="flex items-center justify-between mt-auto pt-2 border-t border-black/[0.05]">
        <span className="text-[10px] text-black/35">
          {job.published_at || job.created_date
            ? `Posted ${new Date(job.published_at || job.created_date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`
            : "Posted on GAIN Power"}
        </span>
        {applyUrl ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              // Applying requires a signed-in account: visitors are sent to sign in first.
              requireAuth(() => window.open(applyUrl, "_blank", "noopener,noreferrer"));
            }}
            className="flex items-center gap-1 text-[11px] font-bold text-white bg-black hover:bg-black/85 px-3 py-1.5 rounded-full transition-colors"
          >
            Apply <ExternalLink className="w-3 h-3" />
          </button>
        ) : (
          <Link to={jobLink} onClick={(e) => e.stopPropagation()} className="flex items-center gap-1 text-[11px] font-bold text-white bg-[#144fd9] hover:bg-[#144fd9]/85 px-3 py-1.5 rounded-full transition-colors">
            Apply <ExternalLink className="w-3 h-3" />
          </Link>
        )}
      </div>
    </div>
  );
}



export default function Jobs() {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedEmploymentTypes, setSelectedEmploymentTypes] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedJobFunctions, setSelectedJobFunctions] = useState([]);
  const [selectedOrgTypes, setSelectedOrgTypes] = useState([]);
  const [selectedSalaries, setSelectedSalaries] = useState([]);
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [user, setUser] = useState(null);
  const requireAuth = useAuthAction();

  const toggleLocation = (val) => setSelectedLocations((p) => p.includes(val) ? p.filter((x) => x !== val) : [...p, val]);
  const toggleEmploymentType = (val) => setSelectedEmploymentTypes((p) => p.includes(val) ? p.filter((x) => x !== val) : [...p, val]);
  const toggleTag = (val) => setSelectedTags((p) => p.includes(val) ? p.filter((x) => x !== val) : [...p, val]);
  const toggleJobFunction = (val) => setSelectedJobFunctions((p) => p.includes(val) ? p.filter((x) => x !== val) : [...p, val]);
  const toggleOrgType = (val) => setSelectedOrgTypes((p) => p.includes(val) ? p.filter((x) => x !== val) : [...p, val]);
  const toggleSalary = (val) => setSelectedSalaries((p) => p.includes(val) ? p.filter((x) => x !== val) : [...p, val]);

  const resetFilters = () => {
    setSelectedLocations([]);
    setSelectedEmploymentTypes([]);
    setSelectedTags([]);
    setSelectedJobFunctions([]);
    setSelectedOrgTypes([]);
    setSelectedSalaries([]);
  };

  const activeFiltersCount = selectedLocations.length + selectedEmploymentTypes.length + selectedTags.length + selectedJobFunctions.length + selectedOrgTypes.length + selectedSalaries.length;

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: internalJobs = [], isLoading, isError } = useQuery({
    queryKey: ["internal-jobs"],
    queryFn: () => publicList("Job", { status: "published", source: "career_center" }, "-created_date", 500),
    staleTime: 30000,
  });

  const allTags = useMemo(() => {
    const tags = new Set();
    internalJobs.forEach(job => {
      if (job.tags && Array.isArray(job.tags)) {
        job.tags.forEach(t => tags.add(t));
      }
    });
    return Array.from(tags).sort().map(t => ({ value: t, label: t }));
  }, [internalJobs]);

  // Governed vocabulary from the GAIN Power Career Taxonomy 2026.2 (MarketplaceTag families).
  // Filter options come from the taxonomy first; values found on posted jobs that aren't in the
  // taxonomy yet are appended so legacy posts stay filterable.
  const { data: careerTags = [] } = useQuery({
    queryKey: ["career-taxonomy-tags"],
    queryFn: () => publicList("MarketplaceTag", { taxonomy_version: "2026.2", status: "active" }, "sort_order", 200),
    staleTime: 300000,
  });

  const tagsByFamily = useMemo(() => {
    const fam = {};
    careerTags.forEach(t => {
      if (!fam[t.tag_family]) fam[t.tag_family] = [];
      fam[t.tag_family].push(t);
    });
    Object.values(fam).forEach(list => list.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)));
    return fam;
  }, [careerTags]);

  const allJobFunctions = useMemo(() => {
    const canonical = (tagsByFamily.job_function || []).map(t => ({ value: t.name, label: t.name }));
    const known = new Set(canonical.map(o => o.value));
    const legacy = new Set();
    internalJobs.forEach(j => j.job_function && !known.has(j.job_function) && legacy.add(j.job_function));
    return [...canonical, ...Array.from(legacy).sort().map(f => ({ value: f, label: f }))];
  }, [tagsByFamily, internalJobs]);

  const allOrgTypes = useMemo(() => {
    const canonical = (tagsByFamily.employer_type || []).map(t => ({ value: t.name, label: t.name }));
    const known = new Set(canonical.map(o => o.value));
    const legacy = new Set();
    internalJobs.forEach(j => j.organization_type && !known.has(j.organization_type) && legacy.add(j.organization_type));
    return [...canonical, ...Array.from(legacy).sort().map(o => ({ value: o, label: o }))];
  }, [tagsByFamily, internalJobs]);

  const locationOptions = [
    { value: "remote", label: "Remote" },
    { value: "hybrid", label: "Hybrid" },
    { value: "on_site", label: "On-Site" }
  ];

  const employmentTypeOptions = [
    { value: "full_time", label: "Full-Time" },
    { value: "part_time", label: "Part-Time" },
    { value: "contract", label: "Contract" },
    { value: "fellowship", label: "Fellowship" },
    { value: "intern", label: "Internship" }
  ];

  const salaryOptions = [
    { value: "under_50k", label: "Under $50k" },
    { value: "50k_100k", label: "$50k - $100k" },
    { value: "100k_150k", label: "$100k - $150k" },
    { value: "over_150k", label: "Over $150k" }
  ];

  const filtered = useMemo(() => {
    return internalJobs.filter(j => {
      if (selectedLocations.length > 0 && !selectedLocations.includes(j.location_type)) return false;
      if (selectedEmploymentTypes.length > 0 && !selectedEmploymentTypes.includes(j.employment_type)) return false;
      if (selectedTags.length > 0 && (!j.tags || !selectedTags.some(t => j.tags.includes(t)))) return false;
      if (selectedJobFunctions.length > 0 && !selectedJobFunctions.includes(j.job_function)) return false;
      if (selectedOrgTypes.length > 0 && !selectedOrgTypes.includes(j.organization_type)) return false;
      
      if (selectedSalaries.length > 0) {
        const from = parseFloat(j.salary_range_from) || 0;
        const matchesSalary = selectedSalaries.some(s => {
          if (s === "under_50k" && from > 0 && from < 50000) return true;
          if (s === "50k_100k" && from >= 50000 && from <= 100000) return true;
          if (s === "100k_150k" && from >= 100000 && from <= 150000) return true;
          if (s === "over_150k" && from > 150000) return true;
          return false;
        });
        if (!matchesSalary) return false;
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          j.title?.toLowerCase().includes(q) ||
          j.org_name?.toLowerCase().includes(q) ||
          j.location_text?.toLowerCase().includes(q) ||
          j.job_function?.toLowerCase().includes(q) ||
          (j.tags && j.tags.some(t => t.toLowerCase().includes(q)))
        );
      }
      return true;
    }).sort((a, b) => {
      const postedTime = (job) => {
        const value = job.published_at || job.created_date;
        const time = value ? new Date(value).getTime() : 0;
        return Number.isFinite(time) ? time : 0;
      };
      const expiryTime = (job) => {
        const time = job.expires_at ? new Date(job.expires_at).getTime() : Number.POSITIVE_INFINITY;
        return Number.isFinite(time) ? time : Number.POSITIVE_INFINITY;
      };
      const salaryLow = (job) => {
        const value = parseFloat(job.salary_range_from || job.salary_range_to);
        return Number.isFinite(value) ? value : null;
      };
      const salaryHigh = (job) => {
        const value = parseFloat(job.salary_range_to || job.salary_range_from);
        return Number.isFinite(value) ? value : null;
      };

      if (sortBy === "featured") {
        const aBoosted = a.boosted_until && new Date(a.boosted_until) > new Date() ? 1 : 0;
        const bBoosted = b.boosted_until && new Date(b.boosted_until) > new Date() ? 1 : 0;
        if (aBoosted !== bBoosted) return bBoosted - aBoosted;
        const featuredDiff = (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
        if (featuredDiff !== 0) return featuredDiff;
        return postedTime(b) - postedTime(a);
      }

      if (sortBy === "closing_soon") {
        const expiryDiff = expiryTime(a) - expiryTime(b);
        if (expiryDiff !== 0) return expiryDiff;
        return postedTime(b) - postedTime(a);
      }

      if (sortBy === "salary_high") {
        const av = salaryHigh(a);
        const bv = salaryHigh(b);
        if (av === null && bv !== null) return 1;
        if (av !== null && bv === null) return -1;
        if (av !== null && bv !== null && av !== bv) return bv - av;
        return postedTime(b) - postedTime(a);
      }

      if (sortBy === "salary_low") {
        const av = salaryLow(a);
        const bv = salaryLow(b);
        if (av === null && bv !== null) return 1;
        if (av !== null && bv === null) return -1;
        if (av !== null && bv !== null && av !== bv) return av - bv;
        return postedTime(b) - postedTime(a);
      }

      if (sortBy === "employer_az") {
        const employerDiff = (a.org_name || "").localeCompare(b.org_name || "", undefined, { sensitivity: "base" });
        if (employerDiff !== 0) return employerDiff;
        return (a.title || "").localeCompare(b.title || "", undefined, { sensitivity: "base" });
      }

      return postedTime(b) - postedTime(a);
    });
  }, [internalJobs, search, sortBy, selectedLocations, selectedEmploymentTypes, selectedTags, selectedJobFunctions, selectedOrgTypes, selectedSalaries]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Dynamic Hero Section */}
      <div className="relative bg-black rounded-3xl overflow-hidden mb-10 border border-black/10">
        {/* Abstract Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-black via-black to-[#12ccf7]/30 pointer-events-none"></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-transparent to-black pointer-events-none"></div>

        <div className="relative z-10 px-6 py-16 md:py-24 max-w-4xl mx-auto flex flex-col items-center text-center">
          <h1 className="text-4xl md:text-6xl font-black text-white uppercase tracking-tight mb-4">
            Accelerate Your Progressive Career
          </h1>
          <p className="text-lg md:text-xl text-white/80 font-medium mb-10 max-w-2xl">
            Connect with campaigns and organizations. Discover roles that drive change. Build your impact.
          </p>

          {/* Centralized Search */}
          <div className="w-full relative max-w-3xl mb-6 shadow-2xl">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-black/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for campaign jobs, advocacy roles, or progressive causes..."
              className="w-full pl-16 pr-16 py-5 rounded-full text-lg border-0 focus:ring-4 focus:ring-[#12ccf7]/50 focus:outline-none placeholder:text-black/30 text-black shadow-inner"
            />
            {search ? (
              <button onClick={() => setSearch("")} className="absolute right-6 top-1/2 -translate-y-1/2 bg-black/5 hover:bg-black/10 p-2 rounded-full transition-colors">
                <X className="w-5 h-5 text-black/60" />
              </button>
            ) : (
              <div className="absolute right-4 top-1/2 -translate-y-1/2 bg-[#12ccf7] text-black w-10 h-10 rounded-full flex items-center justify-center pointer-events-none">
                <Search className="w-5 h-5" />
              </div>
            )}
          </div>

          {/* Quick Suggestions */}
          <div className="flex flex-col sm:flex-row items-center gap-3 justify-center text-white/80">
            <span className="text-sm font-medium sm:mr-2">Not sure where to begin? Try:</span>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {['Campaign Manager', 'Digital', 'Remote', 'Field Director', 'Internship'].map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSearch(tag)}
                  className="px-4 py-1.5 rounded-full border border-white/20 bg-white/5 hover:bg-white/20 text-sm transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Value Propositions / Actions on corners (Desktop) */}
        <div className="hidden lg:flex absolute top-6 right-6 gap-3 z-20">
          <Button 
            variant="outline" 
            onClick={() => requireAuth(() => setIsAlertModalOpen(true))}
            className="gap-2 bg-black/20 backdrop-blur-md text-white border-white/20 hover:bg-white/20 hover:text-white"
          >
            <Bell className="w-4 h-4" /> Create Job Alert
          </Button>
          <a href="https://careercenter.gainpower.org/" target="_blank" rel="noopener noreferrer">
            <Button className="gap-2 bg-[#bffa30] text-black hover:bg-[#bffa30]/90 font-bold uppercase tracking-wider border-0">
              <Briefcase className="w-4 h-4" /> Post a Job
            </Button>
          </a>
        </div>
      </div>

      {/* Create Profile Prompt */}
      {!user && (
        <div className="mb-10 bg-blue-50 border border-blue-100 rounded-xl p-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold text-sm text-blue-900">Apply Faster &amp; Get Discovered</h3>
            <p className="text-xs text-blue-700 mt-1">Create your GAIN Power profile to stand out to employers and network with peers.</p>
          </div>
          <Button onClick={() => base44.auth.redirectToLogin()} className="shrink-0 bg-[#144fd9] text-white hover:bg-[#144fd9]/90 rounded-full text-xs font-bold uppercase tracking-wider px-6">
            Create Profile
          </Button>
        </div>
      )}

      {/* Main Content with Sidebar */}
      <div className="flex flex-col lg:flex-row gap-6 mb-12">
        <JobFilterSidebar 
          locations={locationOptions}
          employmentTypes={employmentTypeOptions}
          tags={allTags}
          jobFunctions={allJobFunctions}
          orgTypes={allOrgTypes}
          salaries={salaryOptions}
          selectedLocations={selectedLocations}
          selectedEmploymentTypes={selectedEmploymentTypes}
          selectedTags={selectedTags}
          selectedJobFunctions={selectedJobFunctions}
          selectedOrgTypes={selectedOrgTypes}
          selectedSalaries={selectedSalaries}
          onLocationChange={toggleLocation}
          onEmploymentTypeChange={toggleEmploymentType}
          onTagChange={toggleTag}
          onJobFunctionChange={toggleJobFunction}
          onOrgTypeChange={toggleOrgType}
          onSalaryChange={toggleSalary}
          onReset={resetFilters}
          activeFiltersCount={activeFiltersCount}
        />
        
        <div className="flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <p className="text-xs text-black/40">{isLoading ? "Loading..." : `${filtered.length} job${filtered.length !== 1 ? "s" : ""}`}</p>
            <label className="flex items-center gap-2 text-xs font-semibold text-black/55">
              <span>Sort by</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-9 rounded-lg border border-black/15 bg-white px-3 pr-8 text-xs font-medium text-black focus:outline-none focus:ring-2 focus:ring-[#12ccf7]/40"
                aria-label="Sort jobs"
              >
                <option value="newest">Newest first</option>
                <option value="featured">Featured / promoted first</option>
                <option value="closing_soon">Closing soon</option>
                <option value="salary_high">Salary: high to low</option>
                <option value="salary_low">Salary: low to high</option>
                <option value="employer_az">Employer: A–Z</option>
              </select>
            </label>
          </div>

          {/* Need a vendor CTA */}
          <div className="mb-6 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-semibold text-sm text-slate-900">Need help instead of hiring staff?</h3>
              <p className="text-xs text-slate-500 mt-1">Find top progressive consultants, agencies, and tech vendors.</p>
            </div>
            <Link to="/democracydirectory/marketplace" className="shrink-0">
              <Button variant="outline" className="border-black/10 text-black hover:bg-[#12ccf7]/5 rounded-full text-xs font-bold uppercase tracking-wider px-5 shadow-sm">
                Browse Services
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-44 bg-black/5 rounded-2xl animate-pulse" />)}
            </div>
          ) : filtered.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.slice(0, 3).map(job => <JobCard key={job.id} job={job} />)}
              {!user && filtered.length > 3 && (
                <div className="relative col-span-full mt-4">
                  <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center rounded-2xl p-6 text-center border border-black/10">
                    <div className="w-14 h-14 bg-[#bffa30] text-[#8ec800] rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                      <Lock className="w-6 h-6" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">Unlock the Job Board</h3>
                    <p className="text-sm text-black/70 mb-6 max-w-sm mx-auto">
                      Create a free account to access hundreds of open roles in the progressive movement.
                    </p>
                    <Button onClick={() => base44.auth.redirectToLogin()} className="bg-black text-white hover:bg-black/80 rounded-full px-8 py-2 text-sm font-bold uppercase tracking-wider">
                      Create Profile
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-30 select-none pointer-events-none">
                    {filtered.slice(3, 6).map(job => <JobCard key={job.id} job={job} />)}
                  </div>
                </div>
              )}
              {user && filtered.slice(3).map(job => <JobCard key={job.id} job={job} />)}
            </div>
          ) : (
            <div className="text-center py-20 border border-black/10 rounded-2xl">
              <Briefcase className="w-12 h-12 text-black/10 mx-auto" />
              <p className="mt-4 text-black/40">No jobs found matching your filters.</p>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <AdBanner placement="jobs_sidebar" className="h-32" />
      </div>

      <JobAlertModal 
        isOpen={isAlertModalOpen}
        onClose={() => setIsAlertModalOpen(false)}
        user={user}
        initialFilters={{
          search,
          locationFilter: selectedLocations[0] || "all",
          employmentFilter: selectedEmploymentTypes[0] || "all",
          tagFilter: selectedTags[0] || "all",
          jobFunctionFilter: selectedJobFunctions[0] || "all",
          orgTypeFilter: selectedOrgTypes[0] || "all",
          salaryFilter: selectedSalaries[0] || "all"
        }}
      />
    </div>
  );
}