import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Bookmark, Heart, Calendar, Briefcase, Building2, FileText, MapPin, FolderOpen, Sparkles, Trophy, Clock, CheckCircle, XCircle } from "lucide-react";
import AIMatchmaker from "../components/dashboard/AIMatchmaker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import OrgCard from "../components/shared/OrgCard";
import JobCard from "../components/shared/JobCard";
import EventCard from "../components/shared/EventCard";
import MyLists from "../components/dashboard/MyLists";

export default function UserDashboard() {
  const urlParams = new URLSearchParams(window.location.search);
  const defaultTab = urlParams.get("tab") || "follows";
  const [user, setUser] = useState(null);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      setUser(await base44.auth.me());
    })();
  }, []);

  const { data: follows = [] } = useQuery({
    queryKey: ["user-follows", user?.email],
    queryFn: () => base44.entities.OrgFollow.filter({ user_email: user.email, type: "follow" }),
    enabled: !!user,
  });

  const { data: orgBookmarks = [] } = useQuery({
    queryKey: ["user-org-bookmarks", user?.email],
    queryFn: () => base44.entities.OrgFollow.filter({ user_email: user.email, type: "bookmark" }),
    enabled: !!user,
  });

  const { data: jobBookmarks = [] } = useQuery({
    queryKey: ["user-job-bookmarks", user?.email],
    queryFn: () => base44.entities.JobBookmark.filter({ user_email: user.email }),
    enabled: !!user,
  });

  const { data: contentBookmarks = [] } = useQuery({
    queryKey: ["user-content-bookmarks", user?.email],
    queryFn: () => base44.entities.Bookmark.filter({ user_email: user.email }, "-created_date", 100),
    enabled: !!user,
  });

  const { data: rsvps = [] } = useQuery({
    queryKey: ["user-rsvps", user?.email],
    queryFn: () => base44.entities.EventRSVP.filter({ user_email: user.email }),
    enabled: !!user,
  });

  const { data: myNominations = [] } = useQuery({
    queryKey: ["my-nominations", user?.email],
    queryFn: () => base44.entities.AwardNomination.filter({ nominator_email: user.email }, "-created_date", 50),
    enabled: !!user,
  });

  const { data: allOrgs = [] } = useQuery({
    queryKey: ["all-orgs-for-dash"],
    queryFn: () => base44.entities.Organization.filter({ status: "approved" }, "-created_date", 500),
    enabled: !!user,
  });

  const { data: allJobs = [] } = useQuery({
    queryKey: ["all-jobs-for-dash"],
    queryFn: () => base44.entities.Job.filter({ status: "published" }, "-published_at", 500),
    enabled: !!user,
  });

  const { data: allEvents = [] } = useQuery({
    queryKey: ["all-events-for-dash"],
    queryFn: () => base44.entities.Event.filter({ status: "published" }, "start_datetime", 500),
    enabled: !!user,
  });

  const followedOrgs = allOrgs.filter((o) => follows.some((f) => f.org_id === o.id));
  const bookmarkedOrgs = allOrgs.filter((o) => orgBookmarks.some((b) => b.org_id === o.id));
  const savedJobs = allJobs.filter((j) => jobBookmarks.some((b) => b.job_id === j.id));
  const rsvpEvents = allEvents.filter((e) => rsvps.some((r) => r.event_id === e.id));

  if (!user) return <div className="flex items-center justify-center min-h-[50vh]"><div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-14 h-14 rounded-full bg-black/5 flex items-center justify-center">
          <span className="text-xl font-bold text-black/20">{user.full_name?.[0] || "U"}</span>
        </div>
        <div>
          <h1 className="text-2xl font-bold">{user.full_name}</h1>
          <p className="text-sm text-black/50">{user.email}</p>
        </div>
      </div>

      <Tabs defaultValue={defaultTab}>
        <TabsList className="bg-transparent border-b border-black/10 rounded-none w-full justify-start gap-0 h-auto p-0">
          <TabsTrigger value="matches" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <Sparkles className="w-4 h-4 mr-1.5" /> AI Matches
          </TabsTrigger>
          <TabsTrigger value="lists" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <FolderOpen className="w-4 h-4 mr-1.5" /> My Lists
          </TabsTrigger>
          <TabsTrigger value="follows" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <Heart className="w-4 h-4 mr-1.5" /> Following ({followedOrgs.length})
          </TabsTrigger>
          <TabsTrigger value="bookmarks" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <Bookmark className="w-4 h-4 mr-1.5" /> Bookmarks ({bookmarkedOrgs.length + savedJobs.length})
          </TabsTrigger>
          <TabsTrigger value="saved" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <FileText className="w-4 h-4 mr-1.5" /> Saved ({contentBookmarks.length})
          </TabsTrigger>
          <TabsTrigger value="rsvps" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <Calendar className="w-4 h-4 mr-1.5" /> RSVPs ({rsvpEvents.length})
          </TabsTrigger>
          <TabsTrigger value="nominations" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <Trophy className="w-4 h-4 mr-1.5" /> Nominations ({myNominations.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="matches" className="py-6">
          <AIMatchmaker user={user} />
        </TabsContent>

        <TabsContent value="lists" className="py-6">
          <MyLists userEmail={user.email} />
        </TabsContent>

        <TabsContent value="follows" className="py-6">
          {followedOrgs.length === 0 ? (
            <p className="text-center py-12 text-black/30">You're not following any organizations yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {followedOrgs.map((org) => <OrgCard key={org.id} org={org} />)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="bookmarks" className="py-6 space-y-8">
          {bookmarkedOrgs.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2"><Building2 className="w-4 h-4" /> Organizations</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {bookmarkedOrgs.map((org) => <OrgCard key={org.id} org={org} />)}
              </div>
            </div>
          )}
          {savedJobs.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2"><Briefcase className="w-4 h-4" /> Jobs</h3>
              <div className="space-y-3">
                {savedJobs.map((job) => <JobCard key={job.id} job={job} />)}
              </div>
            </div>
          )}
          {bookmarkedOrgs.length === 0 && savedJobs.length === 0 && (
            <p className="text-center py-12 text-black/30">No bookmarks yet.</p>
          )}
        </TabsContent>

        <TabsContent value="saved" className="py-6">
          {contentBookmarks.length === 0 ? (
            <div className="text-center py-16 text-black/30">
              <Bookmark className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p>No saved items yet. Hit the bookmark icon on any post or event.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {contentBookmarks.map((b) => (
                <a
                  key={b.id}
                  href={b.link || "#"}
                  className="flex items-center gap-4 border border-black/8 rounded-xl p-4 hover:border-black/20 hover:shadow-sm transition-all group"
                >
                  {b.image ? (
                    <img src={b.image} alt={b.title} className="w-14 h-14 rounded-lg object-cover shrink-0" />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-black/5 shrink-0 flex items-center justify-center">
                      {b.content_type === "event" ? <MapPin className="w-5 h-5 text-black/20" /> : <FileText className="w-5 h-5 text-black/20" />}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm group-hover:text-[#144fd9] transition-colors line-clamp-1">{b.title || "Untitled"}</p>
                    {b.meta && <p className="text-xs text-black/40 mt-0.5">{b.meta}</p>}
                    <span className="inline-block mt-1 text-[10px] bg-black/5 text-black/40 px-2 py-0.5 rounded-full capitalize">{b.content_type?.replace("_", " ")}</span>
                  </div>
                  <Bookmark className="w-4 h-4 text-black/20 shrink-0" />
                </a>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="rsvps" className="py-6">
          {rsvpEvents.length === 0 ? (
            <div className="text-center py-16 text-black/30">
              <Calendar className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p>No event registrations yet.</p>
              <Link to={createPageUrl("Events")} className="mt-4 inline-block text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black underline">Browse Events</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {rsvpEvents.map((ev) => <EventCard key={ev.id} event={ev} />)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="nominations" className="py-6">
          {myNominations.length === 0 ? (
            <div className="text-center py-16 text-black/30">
              <Trophy className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p>You haven't submitted any nominations yet.</p>
              <Link to="/AwardNominate" className="mt-4 inline-block text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black underline">Nominate Someone</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {myNominations.map((nom) => {
                const statusConfig = {
                  pending:  { icon: Clock,         color: "text-amber-600",  bg: "bg-amber-50",  label: "Under Review" },
                  approved: { icon: CheckCircle,   color: "text-green-700",  bg: "bg-green-50",  label: "Approved" },
                  rejected: { icon: XCircle,       color: "text-red-600",   bg: "bg-red-50",    label: "Not Selected" },
                };
                const s = statusConfig[nom.status] || statusConfig.pending;
                const StatusIcon = s.icon;
                return (
                  <div key={nom.id} className="border border-black/10 rounded-xl p-4 flex items-start gap-4">
                    <div className={`shrink-0 w-9 h-9 rounded-full ${s.bg} flex items-center justify-center`}>
                      <StatusIcon className={`w-4 h-4 ${s.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div>
                          <p className="font-bold text-sm">{nom.nominee_name}</p>
                          {nom.nominee_org && <p className="text-xs text-black/40">{nom.nominee_org}</p>}
                          <p className="text-[10px] text-black/30 mt-0.5">{nom.category_name}</p>
                        </div>
                        <span className={`text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full ${s.bg} ${s.color}`}>
                          {s.label}
                        </span>
                      </div>
                      {nom.statement && (
                        <p className="text-xs text-black/50 mt-2 line-clamp-2 leading-relaxed">{nom.statement}</p>
                      )}
                      {nom.status === "rejected" && nom.admin_notes && (
                        <p className="text-xs text-red-500/70 mt-1 italic">Note: {nom.admin_notes}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}