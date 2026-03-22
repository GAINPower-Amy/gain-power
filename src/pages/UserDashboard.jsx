import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Bookmark, Heart, Calendar, Briefcase, Building2, User, FolderOpen, Sparkles } from "lucide-react";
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

  const { data: rsvps = [] } = useQuery({
    queryKey: ["user-rsvps", user?.email],
    queryFn: () => base44.entities.EventRSVP.filter({ user_email: user.email }),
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
          <TabsTrigger value="rsvps" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <Calendar className="w-4 h-4 mr-1.5" /> RSVPs ({rsvpEvents.length})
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

        <TabsContent value="rsvps" className="py-6">
          {rsvpEvents.length === 0 ? (
            <p className="text-center py-12 text-black/30">No RSVPs yet.</p>
          ) : (
            <div className="space-y-3">
              {rsvpEvents.map((ev) => <EventCard key={ev.id} event={ev} />)}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}