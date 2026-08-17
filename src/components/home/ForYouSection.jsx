import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { publicList } from "@/lib/publicContent";
import { Sparkles, ArrowRight } from "lucide-react";
import JobCard from "../shared/JobCard";
import EventCard from "../shared/EventCard";
import OrgCard from "../shared/OrgCard";
import { createPageUrl } from "../../utils";

export default function ForYouSection() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: profileData } = useQuery({
    queryKey: ["member-profile", user?.id],
    queryFn: async () => {
      const r = await base44.functions.invoke('getMyMemberProfile', {});
      return r?.data || r;
    },
    enabled: !!user?.id
  });

  const profile = profileData?.profile;

  const { data: allJobs = [] } = useQuery({
    queryKey: ["foryou-jobs"],
    queryFn: () => base44.entities.Job.filter({ status: "published" }, "-published_at", 50),
    enabled: !!profile
  });

  const { data: allEvents = [] } = useQuery({
    queryKey: ["foryou-events"],
    queryFn: () => base44.entities.Event.filter({ status: "published" }, "start_datetime", 50),
    enabled: !!profile
  });

  const { data: allOrgs = [] } = useQuery({
    queryKey: ["foryou-orgs"],
    queryFn: () => publicList("Organization", {}, "-created_date", 50),
    enabled: !!profile
  });

  const { recommendedJobs, recommendedEvents, recommendedOrgs } = useMemo(() => {
    if (!profile) return { recommendedJobs: [], recommendedEvents: [], recommendedOrgs: [] };

    const skills = [...(profile.skills || []), ...(profile.political_skills || [])].map(s => s.toLowerCase());
    const userLocation = profile.location?.toLowerCase() || "";

    const scoreJob = (job) => {
      let score = 0;
      if (job.location_text?.toLowerCase().includes(userLocation) || job.location_type === "remote") score += 2;
      if (job.job_function && skills.some(s => s.includes(job.job_function.toLowerCase()) || job.job_function.toLowerCase().includes(s))) score += 3;
      if (job.tags && job.tags.some(t => skills.includes(t.toLowerCase()))) score += 1;
      return score;
    };

    const scoreEvent = (event) => {
      let score = 0;
      if (event.location_text?.toLowerCase().includes(userLocation) || event.location_type === "virtual") score += 2;
      return score;
    };

    const scoreOrg = (org) => {
      let score = 0;
      if (org.primary_location?.toLowerCase().includes(userLocation) || org.remote_only) score += 2;
      if (org.categories && org.categories.some(c => skills.some(s => s.includes(c.toLowerCase()) || c.toLowerCase().includes(s)))) score += 3;
      return score;
    };

    const recJobs = [...allJobs].map(j => ({ ...j, score: scoreJob(j) })).filter(j => j.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
    const recEvents = [...allEvents].map(e => ({ ...e, score: scoreEvent(e) })).filter(e => e.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
    const recOrgs = [...allOrgs].map(o => ({ ...o, score: scoreOrg(o) })).filter(o => o.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);

    return { 
      // Fallback to recent if we don't have perfect matches, just so the UI isn't empty
      recommendedJobs: recJobs.length ? recJobs : allJobs.slice(0, 3), 
      recommendedEvents: recEvents.length ? recEvents : allEvents.slice(0, 3), 
      recommendedOrgs: recOrgs.length ? recOrgs : allOrgs.slice(0, 3) 
    };
  }, [profile, allJobs, allEvents, allOrgs]);

  if (!user || !profile) return null;

  if (recommendedJobs.length === 0 && recommendedEvents.length === 0 && recommendedOrgs.length === 0) {
      return null;
  }

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20">
      <div className="flex items-end justify-between mb-8 border-b-2 border-black pb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#eb00b0] mb-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Personalized For You
          </p>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Recommended</h2>
        </div>
      </div>

      <div className="space-y-12">
        {recommendedJobs.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Jobs Matching Your Profile</h3>
              <Link to={createPageUrl("Jobs")} className="group flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors">
                View All <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendedJobs.map(job => <JobCard key={job.id} job={job} />)}
            </div>
          </div>
        )}

        {recommendedEvents.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Events Near You</h3>
              <Link to={createPageUrl("Events")} className="group flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors">
                View All <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendedEvents.map(event => <EventCard key={event.id} event={event} />)}
            </div>
          </div>
        )}

        {recommendedOrgs.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Organizations You Might Like</h3>
              <Link to={createPageUrl("Directory")} className="group flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors">
                View All <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendedOrgs.map(org => <OrgCard key={org.id} org={org} />)}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}