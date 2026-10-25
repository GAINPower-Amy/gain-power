import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { publicList } from "@/lib/publicContent";
import { TrendingUp, ArrowRight, CheckCircle2 } from "lucide-react";

export default function TrendingSection() {
  const { data: newOrgs = [] } = useQuery({
    queryKey: ["trending-orgs"],
    queryFn: () => publicList("Organization", {}, "-created_date", 8),
  });

  const { data: recentJobs = [] } = useQuery({
    queryKey: ["trending-jobs"],
    queryFn: () => base44.entities.Job.filter({ status: "published" }, "-published_at", 5),
  });

  if (newOrgs.length === 0) return null;

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const brandNewOrgs = newOrgs.filter(o => new Date(o.created_date) > sevenDaysAgo);
  const newJobsThisWeek = recentJobs.filter(j => new Date(j.published_at || j.created_date) > sevenDaysAgo);

  const ORG_TYPE_LABELS = {
    political_consulting: "Political Consulting",
    tech_data_vendor: "Tech / Data",
    creative_media_vendor: "Creative / Media",
    legal_compliance_accounting: "Legal / Compliance",
    fundraising_vendor: "Fundraising",
    field_organizing_vendor: "Field / Organizing",
    training_coaching: "Training / Coaching",
    nonprofit_advocacy: "Nonprofit / Advocacy",
    candidate_campaign: "Candidate Campaign",
    other: "Other",
  };

  const AVAILABILITY_CONFIG = {
    accepting_clients: { label: "Accepting Clients", color: "bg-[#00bf63]/10 text-[#00bf63] border-[#00bf63]/20" },
    limited_availability: { label: "Limited Availability", color: "bg-amber-50 text-amber-700 border-amber-200" },
    at_capacity: { label: "At Capacity", color: "bg-red-50 text-red-600 border-red-200" },
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20">
      {/* Header */}
      <div className="flex items-end justify-between mb-8 border-b-2 border-black pb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1 flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3" /> This Week
          </p>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">New to the Network</h2>
        </div>
        <div className="flex items-center gap-6 mb-1">
          {brandNewOrgs.length > 0 && (
            <div className="text-right hidden sm:block">
              <p className="text-2xl font-black text-[#12ccf7]">{brandNewOrgs.length}</p>
              <p className="text-[10px] text-black/30 uppercase tracking-wider">New Orgs</p>
            </div>
          )}
          {newJobsThisWeek.length > 0 && (
            <div className="text-right hidden sm:block">
              <p className="text-2xl font-black text-[#bffa30]">{newJobsThisWeek.length}</p>
              <p className="text-[10px] text-black/30 uppercase tracking-wider">New Jobs</p>
            </div>
          )}
          <Link
            to="/democracydirectories/marketplace"
            className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors"
          >
            Browse All <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Horizontally scrolling org cards */}
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4">
        {newOrgs.map((org) => {
          const avail = org.availability_status ? AVAILABILITY_CONFIG[org.availability_status] : null;
          return (
            <Link
              key={org.id}
              to={`/org/${org.slug || org.id}`}
              className="group flex-shrink-0 w-52 bg-white border border-black/8 rounded-2xl overflow-hidden hover:border-black/20 hover:shadow-lg transition-all duration-300"
            >
              {/* Cover */}
              <div className="h-20 bg-black/5 relative overflow-hidden">
                {org.cover_image ? (
                  <img src={org.cover_image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-black/5 to-black/15" />
                )}
              </div>
              <div className="p-4 pt-0">
                {/* Logo */}
                <div className="w-10 h-10 rounded-xl border-2 border-white bg-white shadow-sm -mt-5 relative z-10 overflow-hidden flex items-center justify-center mb-2">
                  {org.logo ? (
                    <img src={org.logo} alt={org.org_name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-sm font-bold text-black/20">{org.org_name?.[0]}</span>
                  )}
                </div>
                <div className="flex items-center gap-1 mb-1">
                  <h3 className="font-semibold text-xs group-hover:text-[#144fd9] transition-colors line-clamp-1 leading-tight">
                    {org.org_name}
                  </h3>
                  {org.is_verified && <CheckCircle2 className="w-3 h-3 text-[#12ccf7] shrink-0" />}
                </div>
                <p className="text-[10px] text-black/40 mb-2">
                  {ORG_TYPE_LABELS[org.org_type] || org.org_type}
                </p>
                {avail && (
                  <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full border ${avail.color}`}>
                    {avail.label}
                  </span>
                )}
                {org.tags?.length > 0 && (
                  <p className="text-[9px] text-black/30 mt-2 line-clamp-1">{org.tags.slice(0, 3).join(" · ")}</p>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}