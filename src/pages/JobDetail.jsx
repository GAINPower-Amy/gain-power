import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import {
  MapPin, Clock, Briefcase, Building2, ExternalLink, Bookmark,
  ArrowLeft, DollarSign, Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ReactMarkdown from "react-markdown";
import moment from "moment";

const EMP_LABELS = { full_time: "Full-Time", part_time: "Part-Time", contract: "Contract", fellowship: "Fellowship", intern: "Internship" };
const LOC_LABELS = { remote: "Remote", hybrid: "Hybrid", on_site: "On-Site" };

function useOgMeta(job) {
  useEffect(() => {
    if (!job) return;
    const setMeta = (property, content) => {
      let el = document.querySelector(`meta[property="${property}"]`);
      if (!el) { el = document.createElement("meta"); el.setAttribute("property", property); document.head.appendChild(el); }
      el.setAttribute("content", content);
    };
    const title = `${job.title}${job.org_name ? ` — ${job.org_name}` : ""} | GAINPower Jobs`;
    const desc = job.description ? job.description.replace(/[#*>\-`]/g, "").slice(0, 200) : "Apply now on GAINPower.";
    const image = job.share_image || job.org_logo || "https://gainpower.org/og-default.jpg";
    setMeta("og:title", title);
    setMeta("og:description", desc);
    setMeta("og:image", image);
    setMeta("og:url", window.location.href);
    setMeta("og:type", "website");
    document.title = title;
    return () => { document.title = "GAINPower"; };
  }, [job]);
}

export default function JobDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const jobId = urlParams.get("id");
  const jobSlug = urlParams.get("slug");
  const [user, setUser] = useState(null);
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (auth) setUser(await base44.auth.me());
    })();
  }, []);

  useOgMeta(job);

  const { data: job, isLoading } = useQuery({
    queryKey: ["job", jobId || jobSlug],
    queryFn: async () => {
      const filter = jobSlug ? { slug: jobSlug } : { id: jobId };
      const r = await base44.entities.Job.filter(filter);
      return r[0];
    },
    enabled: !!(jobId || jobSlug),
  });

  const { data: bookmarks = [] } = useQuery({
    queryKey: ["job-bookmark", job?.id, user?.email],
    queryFn: () => base44.entities.JobBookmark.filter({ job_id: job.id, user_email: user.email }),
    enabled: !!job?.id && !!user,
  });

  useEffect(() => { setBookmarked(bookmarks.length > 0); }, [bookmarks]);

  const handleBookmark = async () => {
    if (!user) return base44.auth.redirectToLogin();
    if (bookmarked) {
      if (bookmarks[0]) await base44.entities.JobBookmark.delete(bookmarks[0].id);
      setBookmarked(false);
    } else {
      await base44.entities.JobBookmark.create({ job_id: job.id, user_email: user.email });
      setBookmarked(true);
    }
  };

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-20"><div className="animate-pulse space-y-4"><div className="h-8 bg-black/5 rounded w-1/2" /><div className="h-4 bg-black/5 rounded w-1/3" /><div className="h-64 bg-black/5 rounded" /></div></div>;
  if (!job) return <div className="max-w-3xl mx-auto px-4 py-20 text-center"><Briefcase className="w-12 h-12 text-black/10 mx-auto" /><p className="mt-4 text-black/40">Job not found.</p></div>;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <Link to={createPageUrl("Jobs")} className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Jobs
      </Link>

      <div className="flex items-start gap-5 mb-8">
        <div className="w-16 h-16 rounded-xl bg-black/5 shrink-0 flex items-center justify-center overflow-hidden">
          {job.org_logo ? <img src={job.org_logo} className="w-full h-full object-cover" /> : <Building2 className="w-6 h-6 text-black/20" />}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl md:text-3xl font-bold">{job.title}</h1>
          <Link to={createPageUrl("OrgProfile") + `?id=${job.org_id}`} className="text-sm text-black/50 hover:text-[#144fd9]">
            {job.org_name}
          </Link>
          <div className="flex items-center gap-3 mt-3 flex-wrap">
            {job.employment_type && <Badge variant="outline" className="border-black/10 text-xs">{EMP_LABELS[job.employment_type]}</Badge>}
            {job.location_type && <span className="flex items-center gap-1 text-xs text-black/40"><MapPin className="w-3 h-3" />{LOC_LABELS[job.location_type]}</span>}
            {job.location_text && <span className="text-xs text-black/40">{job.location_text}</span>}
            {job.compensation_range && <span className="flex items-center gap-1 text-xs text-black/40"><DollarSign className="w-3 h-3" />{job.compensation_range}</span>}
          </div>
        </div>
      </div>

      <div className="flex gap-3 mb-8">
        {job.how_to_apply && (
          <a href={job.how_to_apply.includes("@") ? `mailto:${job.how_to_apply}` : job.how_to_apply} target="_blank" rel="noopener noreferrer">
            <Button className="bg-black text-white hover:bg-black/80 rounded-full px-6">
              <ExternalLink className="w-4 h-4 mr-2" /> Apply Now
            </Button>
          </a>
        )}
        <Button variant="outline" className="rounded-full" onClick={handleBookmark}>
          <Bookmark className={`w-4 h-4 mr-1.5 ${bookmarked ? "fill-black" : ""}`} />
          {bookmarked ? "Saved" : "Save"}
        </Button>
      </div>

      {job.description && (
        <div className="prose prose-sm max-w-none">
          <ReactMarkdown>{job.description}</ReactMarkdown>
        </div>
      )}

      {job.tags?.length > 0 && (
        <div className="mt-8">
          <h3 className="text-sm font-semibold mb-3">Skills & Tags</h3>
          <div className="flex flex-wrap gap-2">
            {job.tags.map((t) => <span key={t} className="text-xs bg-black/5 px-2.5 py-1 rounded-full">{t}</span>)}
          </div>
        </div>
      )}

      {job.published_at && (
        <p className="text-xs text-black/30 mt-8">Posted {moment(job.published_at).fromNow()}</p>
      )}
    </div>
  );
}