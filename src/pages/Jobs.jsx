import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Briefcase, MapPin, Building2, ExternalLink, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useNavigate, Link } from "react-router-dom";
import { createPageUrl } from "../utils";

const CAREER_CENTER_SCRIPT = "https://careercenter.gainpower.org/distrib_pages/jobs.cfm?max=20&type=recent";

const LOCATION_COLORS = {
  remote: "bg-green-50 text-green-700 border-green-200",
  hybrid: "bg-blue-50 text-blue-700 border-blue-200",
  on_site: "bg-orange-50 text-orange-700 border-orange-200",
};
const LOCATION_LABELS = { remote: "Remote", hybrid: "Hybrid", on_site: "On-Site" };

function JobCard({ job }) {
  const navigate = useNavigate();
  const applyUrl = job.external_url || job.how_to_apply;
  
  const handleClick = (e) => {
    if (e.target.closest('a') || e.target.closest('button')) return;
    navigate(createPageUrl("JobDetail") + "?id=" + job.id);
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
              <Link to={createPageUrl("JobDetail") + "?id=" + job.id} className="hover:underline">{job.title}</Link>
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
        {applyUrl && (
          <a href={applyUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs font-semibold text-black hover:underline">
            Apply <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
}

function CareerCenterEmbed() {
  const css = `
    body { margin: 0; padding: 0; font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 13px; color: #111; }
    a { color: #111; font-weight: 600; text-decoration: none; }
    a:hover { text-decoration: underline; }
    table { width: 100%; border-collapse: collapse; }
    tr { border-bottom: 1px solid #ececec; }
    tr:last-child { border-bottom: none; }
    td { padding: 14px 4px; vertical-align: top; line-height: 1.6; }
    font, .location, .employer { color: #666; font-size: 12px; }
  `;
  const html = `<!DOCTYPE html><html><head><base target="_blank"><style>${css}</style></head><body><script language="javascript" type="text/javascript" src="${CAREER_CENTER_SCRIPT}"><\/script></body></html>`;
  const src = `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;
  return <iframe src={src} style={{ width: "100%", minHeight: "500px", border: "none" }} title="GAIN Career Center Jobs" />;
}

export default function Jobs() {
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");

  const { data: internalJobs = [], isLoading } = useQuery({
    queryKey: ["internal-jobs"],
    queryFn: () => base44.entities.Job.filter({ status: "published" }, "-published_at", 100),
  });

  const filtered = useMemo(() => {
    return internalJobs.filter(j => {
      if (locationFilter !== "all" && j.location_type !== locationFilter) return false;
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
  }, [internalJobs, search, locationFilter]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Jobs</h1>
          <p className="text-black/50 mt-1">Career opportunities across the progressive ecosystem</p>
        </div>
        <a href="https://careercenter.gainpower.org/employer/pricing/" target="_blank" rel="noopener noreferrer">
          <Button size="sm" className="gap-2">
            <Briefcase className="w-4 h-4" /> Post a Job
          </Button>
        </a>
      </div>

      {/* Internal Jobs Section */}
      {(isLoading || internalJobs.length > 0) && (
        <div className="mb-12">
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
            <div className="relative flex-1">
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
              className="border border-input rounded-md px-3 py-2 text-sm bg-background"
            >
              <option value="all">All Locations</option>
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="on_site">On-Site</option>
            </select>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-44 bg-black/5 rounded-2xl animate-pulse" />)}
            </div>
          ) : filtered.length > 0 ? (
            <>
              <h2 className="text-sm font-semibold text-black/40 uppercase tracking-wider mb-3">
                Posted on GAIN Power ({filtered.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map(job => <JobCard key={job.id} job={job} />)}
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* Career Center Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-black/40 uppercase tracking-wider">From the GAIN Career Center</h2>
          <a href="https://careercenter.gainpower.org/jobseeker/search/results/" target="_blank" rel="noopener noreferrer" className="text-xs text-black/40 hover:text-black underline">
            View all →
          </a>
        </div>
        <div className="border border-black/10 rounded-2xl p-4 bg-white">
          <CareerCenterEmbed />
        </div>
      </div>
    </div>
  );
}