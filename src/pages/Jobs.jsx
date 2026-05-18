import React, { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Briefcase, MapPin, Building2, ExternalLink, Search, Lock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useNavigate, Link } from "react-router-dom";
import { createPageUrl } from "../utils";

import JobAlertModal from "../components/jobs/JobAlertModal";
import JobFilterSidebar from "../components/jobs/JobFilterSidebar";
import { Bell, X } from "lucide-react";

const LOCATION_COLORS = {
  remote: "bg-green-50 text-green-700 border-green-200",
  hybrid: "bg-blue-50 text-blue-700 border-blue-200",
  on_site: "bg-orange-50 text-orange-700 border-orange-200",
};
const LOCATION_LABELS = { remote: "Remote", hybrid: "Hybrid", on_site: "On-Site" };

function JobCard({ job }) {
  const navigate = useNavigate();
  const applyUrl = job.external_url || job.how_to_apply;
  const orgSlug = job.org_name ? job.org_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : 'company';
  const dateStr = job.published_at ? job.published_at.split('T')[0] : (job.created_date ? job.created_date.split('T')[0] : 'date');
  const jobLink = job.slug ? `/${orgSlug}/${dateStr}/${job.slug}` : `/JobDetail?id=${job.id}`;
  
  const handleClick = (e) => {
    if (e.target.closest('a') || e.target.closest('button')) return;
    navigate(jobLink);
  };

  return (
    <div onClick={handleClick} className={`bg-white border ${job.featured ? 'border-amber-400 bg-amber-50/40 shadow-sm' : 'border-black/10 hover:border-black/25 hover:shadow-sm'} rounded-2xl p-5 transition-all flex flex-col gap-3 cursor-pointer`}>
      <div className="flex items-start gap-4">
        <img 
          src={job.org_logo || job.share_image || "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=200&q=80&auto=format&fit=crop"} 
          alt={job.org_name || "Company Logo"} 
          className="w-16 h-16 rounded-xl object-cover border border-black/10 shrink-0 bg-white" 
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-sm leading-snug line-clamp-2">
              <Link to={jobLink} className="hover:underline">{job.title}</Link>
            </h3>
            {job.featured && (
              <span className="text-[10px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full shrink-0">Featured</span>
            )}
          </div>
          {job.org_name && <p className="text-xs text-black/50 mt-0.5">{job.org_name}</p>}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        {job.location_type && (
          <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${LOCATION_COLORS[job.location_type] || "bg-gray-50 text-gray-600 border-gray-200"}`}>
            {LOCATION_LABELS[job.location_type] || job.location_type}
          </span>
        )}
        {job.location_text && (
          <span className="text-[11px] text-black/45 flex items-center gap-1">
            <MapPin className="w-3 h-3" />{job.location_text}
          </span>
        )}
        {job.employment_type && (
          <span className="text-[11px] text-black/40 capitalize">{job.employment_type.replace("_", " ")}</span>
        )}
      </div>

      {job.compensation_range && <p className="text-xs text-black/50">{job.compensation_range}</p>}
      {job.description && <p className="text-xs text-black/55 line-clamp-2 leading-relaxed">{job.description}</p>}

      <div className="flex items-center justify-between mt-auto pt-1">
        <span className="text-[10px] text-black/30">Posted on GAIN Power</span>
        {applyUrl ? (
          <a href={applyUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs font-semibold text-black hover:underline">
            Apply <ExternalLink className="w-3 h-3" />
          </a>
        ) : (
          <Link to={jobLink} className="flex items-center gap-1 text-xs font-semibold text-[#144fd9] hover:underline">
            Apply Internally <ExternalLink className="w-3 h-3" />
          </Link>
        )}
      </div>
    </div>
  );
}



export default function Jobs() {
  const [search, setSearch] = useState("");
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedEmploymentTypes, setSelectedEmploymentTypes] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedJobFunctions, setSelectedJobFunctions] = useState([]);
  const [selectedOrgTypes, setSelectedOrgTypes] = useState([]);
  const [selectedSalaries, setSelectedSalaries] = useState([]);
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [user, setUser] = useState(null);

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

  const { data: internalJobs = [], isLoading } = useQuery({
    queryKey: ["internal-jobs"],
    queryFn: () => base44.entities.Job.filter({ status: "published" }, "-published_at", 100),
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

  const allJobFunctions = useMemo(() => {
    const fns = new Set();
    internalJobs.forEach(j => j.job_function && fns.add(j.job_function));
    return Array.from(fns).sort().map(f => ({ value: f, label: f }));
  }, [internalJobs]);

  const allOrgTypes = useMemo(() => {
    const orgs = new Set();
    internalJobs.forEach(j => j.organization_type && orgs.add(j.organization_type));
    return Array.from(orgs).sort().map(o => ({ value: o, label: o }));
  }, [internalJobs]);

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
          j.location_text?.toLowerCase().includes(q)
        );
      }
      return true;
    }).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  }, [internalJobs, search, selectedLocations, selectedEmploymentTypes, selectedTags, selectedJobFunctions, selectedOrgTypes, selectedSalaries]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Jobs</h1>
          <p className="text-black/50 mt-1">Career opportunities across the progressive ecosystem</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setIsAlertModalOpen(true)}
            className="gap-2 text-[#144fd9] border-[#144fd9]/20 hover:bg-[#144fd9]/5"
          >
            <Bell className="w-4 h-4" /> Create Job Alert
          </Button>
          <a href="https://careercenter.gainpower.org/employer/pricing/" target="_blank" rel="noopener noreferrer">
            <Button size="sm" className="gap-2">
              <Briefcase className="w-4 h-4" /> Post a Job
            </Button>
          </a>
        </div>
      </div>

      {/* Create Profile Prompt */}
      {!user && (
        <div className="mb-8 bg-blue-50 border border-blue-100 rounded-xl p-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold text-sm text-blue-900">Apply Faster & Get Discovered</h3>
            <p className="text-xs text-blue-700 mt-1">Create your GAIN Power profile to stand out to employers and network with peers.</p>
          </div>
          <Button onClick={() => base44.auth.redirectToLogin()} className="shrink-0 bg-[#144fd9] text-white hover:bg-[#144fd9]/90 rounded-full text-xs font-bold uppercase tracking-wider px-6">
            Create Profile
          </Button>
        </div>
      )}

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search jobs, organizations, locations…"
            className="w-full pl-11 pr-4 py-3 border border-black/10 rounded-xl text-sm focus:outline-none focus:border-black/30"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="w-4 h-4 text-black/30" />
            </button>
          )}
        </div>
      </div>

      {/* Main Content with Sidebar */}
      {(isLoading || internalJobs.length > 0) && (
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
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs text-black/40">{filtered.length} job{filtered.length !== 1 ? "s" : ""}</p>
            </div>

            {/* Need a vendor CTA */}
            <div className="mb-6 bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-sm text-slate-900">Need help instead of hiring staff?</h3>
                <p className="text-xs text-slate-500 mt-1">Find top progressive consultants, agencies, and tech vendors.</p>
              </div>
              <Link to={createPageUrl("DirectoryConsultants")} className="shrink-0">
                <Button variant="outline" className="border-[#eb00b0]/20 text-[#eb00b0] hover:bg-[#eb00b0]/5 rounded-full text-xs font-bold uppercase tracking-wider px-5 shadow-sm">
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
      )}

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