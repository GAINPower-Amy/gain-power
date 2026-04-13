import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Briefcase, MapPin, Building2, ExternalLink, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useNavigate, Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import CareerCenterFeed from "../components/home/CareerCenterFeed";
import JobAlertModal from "../components/jobs/JobAlertModal";
import { Bell } from "lucide-react";

const LOCATION_COLORS = {
  remote: "bg-green-50 text-green-700 border-green-200",
  hybrid: "bg-blue-50 text-blue-700 border-blue-200",
  on_site: "bg-orange-50 text-orange-700 border-orange-200",
};
const LOCATION_LABELS = { remote: "Remote", hybrid: "Hybrid", on_site: "On-Site" };

function JobCard({ job }) {
  const navigate = useNavigate();
  const applyUrl = job.external_url || job.how_to_apply;
  const jobLink = job.slug ? `/job/${job.slug}` : `/JobDetail?id=${job.id}`;
  
  const handleClick = (e) => {
    if (e.target.closest('a') || e.target.closest('button')) return;
    navigate(jobLink);
  };

  return (
    <div onClick={handleClick} className="bg-white border border-black/10 rounded-2xl p-5 hover:border-black/25 hover:shadow-sm transition-all flex flex-col gap-3 cursor-pointer">
      <div className="flex items-start gap-3">
        {job.org_logo ? (
          <img src={job.org_logo} alt={job.org_name} className="w-10 h-10 rounded-lg object-contain border border-black/10 shrink-0 bg-white" />
        ) : (
          <div className="w-10 h-10 rounded-lg bg-black/5 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5 text-black/30" />
          </div>
        )}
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
  const [locationFilter, setLocationFilter] = useState("all");
  const [employmentFilter, setEmploymentFilter] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const [jobFunctionFilter, setJobFunctionFilter] = useState("all");
  const [orgTypeFilter, setOrgTypeFilter] = useState("all");
  const [salaryFilter, setSalaryFilter] = useState("all");
  const [isAlertModalOpen, setIsAlertModalOpen] = useState(false);
  const [user, setUser] = useState(null);

  React.useEffect(() => {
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
    return Array.from(tags).sort();
  }, [internalJobs]);

  const allJobFunctions = useMemo(() => {
    const fns = new Set();
    internalJobs.forEach(j => j.job_function && fns.add(j.job_function));
    return Array.from(fns).sort();
  }, [internalJobs]);

  const allOrgTypes = useMemo(() => {
    const orgs = new Set();
    internalJobs.forEach(j => j.organization_type && orgs.add(j.organization_type));
    return Array.from(orgs).sort();
  }, [internalJobs]);

  const filtered = useMemo(() => {
    return internalJobs.filter(j => {
      if (locationFilter !== "all" && j.location_type !== locationFilter) return false;
      if (employmentFilter !== "all" && j.employment_type !== employmentFilter) return false;
      if (tagFilter !== "all" && (!j.tags || !j.tags.includes(tagFilter))) return false;
      if (jobFunctionFilter !== "all" && j.job_function !== jobFunctionFilter) return false;
      if (orgTypeFilter !== "all" && j.organization_type !== orgTypeFilter) return false;
      
      if (salaryFilter !== "all") {
        const from = parseFloat(j.salary_range_from) || 0;
        if (salaryFilter === "under_50k" && (from === 0 || from >= 50000)) return false;
        if (salaryFilter === "50k_100k" && (from < 50000 || from > 100000)) return false;
        if (salaryFilter === "100k_150k" && (from < 100000 || from > 150000)) return false;
        if (salaryFilter === "over_150k" && from <= 150000) return false;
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
    });
  }, [internalJobs, search, locationFilter, employmentFilter, tagFilter]);

  const internalBoardJobs = filtered.filter(j => j.source !== "career_center");
  const dncJobs = filtered.filter(j => j.source === "career_center");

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

      {/* Internal Jobs Section */}
      {(isLoading || internalJobs.length > 0) && (
        <div className="mb-12">
          <div className="flex flex-col sm:flex-row gap-3 mb-5 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
              <Input
                placeholder="Search jobs, organizations, locations…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <select
              value={locationFilter}
              onChange={e => setLocationFilter(e.target.value)}
              className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-black/20"
            >
              <option value="all">All Locations</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="on_site">On-Site</option>
            </select>
            <select
              value={employmentFilter}
              onChange={e => setEmploymentFilter(e.target.value)}
              className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-black/20"
            >
              <option value="all">All Job Types</option>
              <option value="full_time">Full-Time</option>
              <option value="part_time">Part-Time</option>
              <option value="contract">Contract</option>
              <option value="fellowship">Fellowship</option>
              <option value="intern">Internship</option>
            </select>
            {allTags.length > 0 && (
              <select
                value={tagFilter}
                onChange={e => setTagFilter(e.target.value)}
                className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-black/20 max-w-[200px]"
              >
                <option value="all">All Tags</option>
                {allTags.map(tag => (
                  <option key={tag} value={tag}>{tag}</option>
                ))}
              </select>
            )}
            
            {allJobFunctions.length > 0 && (
              <select
                value={jobFunctionFilter}
                onChange={e => setJobFunctionFilter(e.target.value)}
                className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-black/20"
              >
                <option value="all">All Job Functions</option>
                {allJobFunctions.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            )}

            {allOrgTypes.length > 0 && (
              <select
                value={orgTypeFilter}
                onChange={e => setOrgTypeFilter(e.target.value)}
                className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-black/20"
              >
                <option value="all">All Org Types</option>
                {allOrgTypes.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            )}

            <select
              value={salaryFilter}
              onChange={e => setSalaryFilter(e.target.value)}
              className="border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-black/20"
            >
              <option value="all">All Salaries</option>
              <option value="under_50k">Under $50k</option>
              <option value="50k_100k">$50k - $100k</option>
              <option value="100k_150k">$100k - $150k</option>
              <option value="over_150k">Over $150k</option>
            </select>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-44 bg-black/5 rounded-2xl animate-pulse" />)}
            </div>
          ) : internalBoardJobs.length > 0 ? (
            <>
              <h2 className="text-sm font-semibold text-black/40 uppercase tracking-wider mb-3">
                Posted on GAIN Power ({internalBoardJobs.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
                {internalBoardJobs.map(job => <JobCard key={job.id} job={job} />)}
              </div>
            </>
          ) : null}

          {/* DNC Jobs Section */}
          {!isLoading && dncJobs.length > 0 && (
            <>
              <h2 className="text-sm font-semibold text-black/40 uppercase tracking-wider mb-3">
                Democratic National Committee Jobs ({dncJobs.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
                {dncJobs.map(job => <JobCard key={job.id} job={job} />)}
              </div>
            </>
          )}
        </div>
      )}

      {/* Career Center Section */}
      <div className="mt-8 border border-black/10 rounded-2xl p-6 md:p-8 bg-white">
        <CareerCenterFeed />
      </div>

      <JobAlertModal 
        isOpen={isAlertModalOpen}
        onClose={() => setIsAlertModalOpen(false)}
        user={user}
        initialFilters={{
          search,
          locationFilter,
          employmentFilter,
          tagFilter,
          jobFunctionFilter,
          orgTypeFilter,
          salaryFilter
        }}
      />
    </div>
  );
}