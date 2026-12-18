import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Briefcase, Building2, MapPin, ArrowRight } from "lucide-react";
import OrgLogo from "@/components/shared/OrgLogo";

/**
 * Right rail for the logged-in home dashboard.
 * Replaces LinkedIn's "News" with our open jobs, plus featured org cards
 * from the directory.
 */
export default function FeedRightSidebar() {
  const { data: jobs = [] } = useQuery({
    queryKey: ["home-feed-jobs"],
    // Imports share one created_date, so sort by published_at, and lead with the
    // paid ones: a featured listing or an active boost comes first.
    queryFn: async () => {
      const published = await base44.entities.Job.filter({ status: "published" }, "-published_at", 40);
      const now = Date.now();
      const rank = (job) => (job.featured || (job.boosted_until && new Date(job.boosted_until) > now) ? 0 : 1);
      return published
        .sort((a, b) => rank(a) - rank(b) || new Date(b.published_at || b.created_date) - new Date(a.published_at || a.created_date))
        .slice(0, 6);
    },
    staleTime: 60000,
  });

  const { data: featuredOrgs = [] } = useQuery({
    queryKey: ["home-feed-featured-orgs"],
    queryFn: () => base44.entities.Organization.filter({ listing_status: "public", featured: true }, "-created_date", 4),
    staleTime: 120000,
  });

  // Fall back to recent public orgs when not enough featured ones exist
  const { data: recentOrgs = [] } = useQuery({
    queryKey: ["home-feed-recent-orgs"],
    queryFn: () => base44.entities.Organization.filter({ listing_status: "public" }, "-created_date", 6),
    staleTime: 120000,
    enabled: featuredOrgs.length < 3,
  });

  const orgsToShow = (featuredOrgs.length >= 3
    ? featuredOrgs
    : [...featuredOrgs, ...recentOrgs.filter(o => !featuredOrgs.some(f => f.id === o.id))]
  ).slice(0, 4);

  return (
    <aside className="space-y-4">
      {/* Open Jobs */}
      <div className="rounded-xl border border-black/10 bg-white overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-black/10">
          <Briefcase className="w-4 h-4 text-black/50" />
          <h3 className="text-xs font-bold tracking-[0.15em] uppercase text-black/60">Open Jobs</h3>
          <Link to="/jobs" className="ml-auto text-[11px] font-semibold text-black/60 hover:text-black hover:underline">All</Link>
        </div>
        <ul>
          {jobs.length === 0 && (
            <li className="px-4 py-6 text-center text-xs text-black/35">No open roles right now.</li>
          )}
          {jobs.map((job) => (
            <li key={job.id}>
              <Link to={`/job/${job.slug || job.id}`} className="flex gap-3 px-4 py-3 hover:bg-black/5 transition-colors">
                <div className="w-9 h-9 rounded-lg bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
                  {job.org_logo ? (
                    <OrgLogo
                      org={{ org_name: job.org_name, logo: job.org_logo }}
                      className="w-full h-full flex items-center justify-center"
                      imgClassName="w-full h-full object-contain p-1 text-[0px]"
                      initialClassName="text-xs font-black text-black/40 uppercase"
                    />
                  ) : (
                    <Briefcase className="w-4 h-4 text-black/30" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-black truncate">{job.title}</p>
                  <p className="text-[11px] text-black/45 truncate">{job.org_name}</p>
                  {job.location_text && (
                    <p className="text-[10px] text-black/35 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-2.5 h-2.5" /> {job.location_text}
                    </p>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Organizations */}
      <div className="rounded-xl border border-black/10 bg-white overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-black/10">
          <Building2 className="w-4 h-4 text-black/50" />
          <h3 className="text-xs font-bold tracking-[0.15em] uppercase text-black/60">Featured Organizations</h3>
          <Link to="/democracydirectory" className="ml-auto text-[11px] font-semibold text-black/60 hover:text-black hover:underline">Browse</Link>
        </div>
        <ul>
          {orgsToShow.length === 0 && (
            <li className="px-4 py-6 text-center text-xs text-black/35">No featured organizations yet.</li>
          )}
          {orgsToShow.map((org) => (
            <li key={org.id}>
              <Link to={`/org/${org.slug || org.id}`} className="flex gap-3 px-4 py-3 hover:bg-black/5 transition-colors">
                <div className="w-9 h-9 rounded-lg bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
                  {org.logo ? (
                    <img src={org.logo} alt={org.org_name} className="w-full h-full object-cover" />
                  ) : (
                    <Building2 className="w-4 h-4 text-black/30" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-black truncate">{org.org_name}</p>
                  {org.tagline && <p className="text-[11px] text-black/45 line-clamp-1">{org.tagline}</p>}
                  {org.primary_location && <p className="text-[10px] text-black/35 mt-0.5">{org.primary_location}</p>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-[10px] text-black/30 text-center px-4">
        GAIN Power · A leadership network for democracy professionals
      </p>
    </aside>
  );
}