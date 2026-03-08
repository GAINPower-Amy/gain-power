import React, { useState, useMemo, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal, X, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import JobCard from "../components/shared/JobCard";
import YMJobsWidget from "../components/shared/YMJobsWidget";

export default function Jobs() {
  React.useEffect(() => {
    base44.auth.isAuthenticated().then((auth) => { if (!auth) base44.auth.redirectToLogin(); });
  }, []);

  const [search, setSearch] = useState("");
  const [empType, setEmpType] = useState("all");
  const [locType, setLocType] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ["all-jobs"],
    queryFn: () => base44.entities.Job.filter({ status: "published" }, "-published_at", 200),
  });

  const filtered = useMemo(() => {
    let result = [...jobs];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (j) => j.title?.toLowerCase().includes(q) || j.org_name?.toLowerCase().includes(q) ||
          j.location_text?.toLowerCase().includes(q) || j.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (empType !== "all") result = result.filter((j) => j.employment_type === empType);
    if (locType !== "all") result = result.filter((j) => j.location_type === locType);
    result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    return result;
  }, [jobs, search, empType, locType]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Jobs</h1>
        <p className="text-black/50 mt-2">Career opportunities across the progressive ecosystem</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
          <input
            type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search jobs..." className="w-full pl-11 pr-4 py-3 border border-black/10 rounded-xl text-sm focus:outline-none focus:border-black/30"
          />
          {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-black/30" /></button>}
        </div>
        <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="rounded-xl border-black/10">
          <SlidersHorizontal className="w-4 h-4 mr-2" /> Filters
        </Button>
      </div>

      {showFilters && (
        <div className="border border-black/10 rounded-xl p-5 mb-6 flex flex-wrap gap-4">
          <div>
            <label className="text-xs font-semibold text-black/50 uppercase tracking-wider">Employment Type</label>
            <Select value={empType} onValueChange={setEmpType}>
              <SelectTrigger className="mt-2 w-40 rounded-lg border-black/10"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="full_time">Full-Time</SelectItem>
                <SelectItem value="part_time">Part-Time</SelectItem>
                <SelectItem value="contract">Contract</SelectItem>
                <SelectItem value="fellowship">Fellowship</SelectItem>
                <SelectItem value="intern">Internship</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs font-semibold text-black/50 uppercase tracking-wider">Location</label>
            <Select value={locType} onValueChange={setLocType}>
              <SelectTrigger className="mt-2 w-40 rounded-lg border-black/10"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="remote">Remote</SelectItem>
                <SelectItem value="hybrid">Hybrid</SelectItem>
                <SelectItem value="on_site">On-Site</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      <p className="text-xs text-black/40 mb-4">{filtered.length} job{filtered.length !== 1 ? "s" : ""}</p>

      {isLoading ? (
        <div className="space-y-3">
          {Array(4).fill(0).map((_, i) => <div key={i} className="h-20 bg-black/[0.02] border border-black/8 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <Briefcase className="w-12 h-12 text-black/10 mx-auto" />
          <p className="mt-4 text-black/40">No jobs found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((job) => <JobCard key={job.id} job={job} />)}
        </div>
      )}

      {/* YourMembership Career Center Widget */}
      <YMJobsWidget />
    </div>
  );
}