import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { MapPin, Clock, Briefcase, Building2, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import moment from "moment";
import ContentSocialShare from "./ContentSocialShare";
import ReportModal from "./ReportModal";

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

export default function JobCard({ job }) {
  const orgSlug = job.org_name ? job.org_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : 'company';
  const dateStr = job.published_at ? job.published_at.split('T')[0] : (job.created_date ? job.created_date.split('T')[0] : 'date');
  const jobLink = job.slug ? `/${orgSlug}/${dateStr}/${job.slug}` : `/JobDetail?id=${job.id}`;
  const isBoosted = job.boosted_until && new Date(job.boosted_until) > new Date();

  return (
    <Link
      to={jobLink}
      className={`group block bg-white border ${isBoosted ? 'border-amber-400 shadow-md ring-2 ring-amber-400/20' : job.featured ? 'border-amber-400 bg-amber-50/30 shadow-sm' : 'border-black/8 hover:border-black/20 hover:shadow-md'} rounded-xl p-5 transition-all duration-300`}
    >
      <div className="flex gap-4">
        <div className="w-16 h-16 rounded-xl bg-black/5 shrink-0 flex items-center justify-center overflow-hidden border border-black/5">
          <img 
            src={job.share_image || job.org_logo || "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=200&q=80&auto=format&fit=crop"} 
            alt={job.org_name || "Company Logo"} 
            className="w-full h-full object-cover" 
          />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-sm group-hover:text-[#144fd9] transition-colors line-clamp-1">
            {job.title}
          </h3>
          <p className="text-xs text-black/50 mt-0.5">{job.org_name}</p>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            {job.employment_type && (
              <Badge variant="outline" className="text-[10px] border-black/10 text-black/60">
                {EMPLOYMENT_LABELS[job.employment_type] || job.employment_type}
              </Badge>
            )}
            {job.location_type && (
              <span className="flex items-center gap-1 text-[10px] text-black/40">
                <MapPin className="w-3 h-3" />
                {LOCATION_LABELS[job.location_type]}
              </span>
            )}
            {job.location_text && (
              <span className="text-[10px] text-black/40">{job.location_text}</span>
            )}
          </div>
          {(job.compensation_range || (job.salary_range_from && job.salary_range_to)) && (
            <p className="text-xs text-black/40 mt-1.5">
              {job.salary_range_from && job.salary_range_to 
                ? `$${job.salary_range_from} - $${job.salary_range_to}${job.pay_type === 'hourly' ? '/hr' : '/yr'}` 
                : job.compensation_range}
            </p>
          )}
          <div className="flex items-center gap-3 mt-4 pt-3 border-t border-slate-100 flex-wrap">
            <span className="text-xs text-slate-500 font-medium hover:text-[#144fd9] transition-colors">
              Explore hiring organization →
            </span>
            <span className="text-slate-300 text-[10px] hidden sm:inline">•</span>
            <Link to={createPageUrl("DirectoryConsultants")} onClick={(e) => e.stopPropagation()} className="text-xs text-slate-400 hover:text-slate-600 transition-colors hidden sm:inline">
              Need a vendor? Browse Services
            </Link>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          {isBoosted && (
            <span className="text-[10px] font-semibold bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm">
              <Zap className="w-3 h-3 fill-amber-500 text-amber-500" /> Boosted
            </span>
          )}
          {job.featured && !isBoosted && (
            <span className="text-[10px] font-semibold bg-[#12ccf7] text-black px-2 py-0.5 rounded-full uppercase tracking-wider">
              Featured
            </span>
          )}
          <div onClick={(e) => e.preventDefault()} className="flex items-center gap-1">
            <ContentSocialShare 
              title={job.title} 
              subtitle={job.org_name} 
              image={job.share_image || job.org_logo} 
              badgeText="HIRING NOW" 
              accentColor="#144fd9" 
              shareText={`Check out this job opportunity: ${job.title} at ${job.org_name} on GAIN Power.`} 
              shareUrl={`${window.location.origin}/functions/socialShare?type=job&id=${job.id}&origin=${encodeURIComponent(window.location.origin)}`}
              variant="ghost"
              size="icon"
              showText={false}
              className="h-8 w-8 text-black/40 hover:text-black hover:bg-black/5 rounded-full"
            />
            <ReportModal contentType="job" contentId={job.id} contentName={job.title} />
          </div>
        </div>
      </div>
    </Link>
  );
}