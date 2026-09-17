import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { MapPin, ArrowRight, RefreshCw } from "lucide-react";

const EMPLOYMENT_LABELS = {
  full_time: "Full-Time",
  part_time: "Part-Time",
  contract: "Contract",
  fellowship: "Fellowship",
  intern: "Internship",
};

const LOCATION_LABELS = {
  remote: "Remote",
  hybrid: "Hybrid",
  on_site: "On-Site",
};

export default function NotFoundJobsTeaser() {
  const [jobs, setJobs] = useState([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    base44.entities.Job.filter({ status: "published" }, "-published_at", 25)
      .then((rows) => {
        if (cancelled) return;
        const open = (rows || []).filter((job) => job.title);
        setJobs(open);
        setIndex(open.length ? Math.floor(Math.random() * open.length) : 0);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading || !jobs.length) return null;

  const job = jobs[index % jobs.length];
  const jobLink = `/job/${job.slug || job.id}`;

  return (
    <section className="w-full max-w-lg text-left">
      <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#eb00b0]">
        While you're here
      </p>
      <h3 className="text-xl sm:text-2xl font-black mt-1">
        {jobs.length >= 25 ? "25+" : jobs.length} live openings are waiting on GAIN
      </h3>

      <Link
        to={jobLink}
        className="group mt-4 block bg-white border-2 border-black rounded-2xl p-5 shadow-[5px_5px_0_#000] hover:-translate-y-0.5 transition-transform"
      >
        <div className="flex gap-4">
          <div className="w-14 h-14 rounded-xl bg-[#12ccf7]/15 border border-black/10 shrink-0 flex items-center justify-center overflow-hidden">
            {job.org_logo ? (
              <img src={job.org_logo} alt={job.org_name || "Organization"} className="w-full h-full object-cover" />
            ) : (
              <span className="text-lg font-black text-[#144fd9] uppercase">
                {(job.org_name || "G").charAt(0)}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-black text-base leading-snug group-hover:text-[#144fd9] transition-colors">
              {job.title}
            </h4>
            {job.org_name && <p className="text-xs text-black/50 mt-0.5">{job.org_name}</p>}
            <div className="flex items-center gap-3 mt-2 flex-wrap text-[11px] text-black/50">
              {job.employment_type && (
                <span className="font-bold uppercase tracking-wide">
                  {EMPLOYMENT_LABELS[job.employment_type] || job.employment_type}
                </span>
              )}
              {job.location_type && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {LOCATION_LABELS[job.location_type] || job.location_type}
                </span>
              )}
              {job.location_text && <span className="truncate">{job.location_text}</span>}
            </div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-black mt-4 group-hover:gap-2 transition-all">
          See this opening <ArrowRight className="w-3 h-3" />
        </span>
      </Link>

      <div className="flex flex-wrap items-center gap-3 mt-4">
        {jobs.length > 1 && (
          <button
            type="button"
            onClick={() => setIndex((current) => (current + 1) % jobs.length)}
            className="inline-flex items-center gap-2 text-xs font-bold px-4 py-2 rounded-full border-2 border-black bg-white hover:bg-black hover:text-white transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Show me another opening
          </button>
        )}
        <Link
          to="/jobs"
          className="text-xs font-bold text-black/55 hover:text-black underline underline-offset-4 decoration-2"
        >
          Browse all jobs
        </Link>
      </div>
    </section>
  );
}