import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { publicList } from "@/lib/publicContent";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Bookmark, Heart, Calendar, Briefcase, Building2, FileText, MapPin, FolderOpen, Sparkles, Trophy, Share2, Bell, CreditCard, Zap, PlayCircle, User } from "lucide-react";
import AIMatchmaker from "../components/dashboard/AIMatchmaker";

import OnboardingSurveyModal from "../components/dashboard/OnboardingSurveyModal";
import JobAlertsTab from "../components/dashboard/JobAlertsTab";
import ImpactDashboardTab from "../components/dashboard/ImpactDashboardTab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Download } from "lucide-react";
import NominationSocialShare from "@/components/awards/NominationSocialShare";
import { Button } from "@/components/ui/button";
import OrgCard from "../components/shared/OrgCard";
import JobCard from "../components/shared/JobCard";
import EventCard from "../components/shared/EventCard";
import MyLists from "../components/dashboard/MyLists";
import NextStepsWidget from "../components/dashboard/NextStepsWidget";
import MemberProfileCard from "../components/dashboard/MemberProfileCard";
import { MessageSquare } from "lucide-react";
import ConversationList from "../components/messages/ConversationList";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

export default function UserDashboard() {
  const urlParams = new URLSearchParams(window.location.search);
  const defaultTab = urlParams.get("tab") || "follows";
  const [user, setUser] = useState(null);
  const [myProfile, setMyProfile] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      const me = await base44.auth.me();
      setUser(me);
      const mine = await base44.functions.invoke('getMyMemberProfile', {});
      setMyProfile((mine?.data || mine)?.profile || null);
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

  const { data: myMemberships = [] } = useQuery({
    queryKey: ["user-memberships", user?.id],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMyOrganizations", {});
      return (response?.data?.organizations || []).map(item => item.membership).filter(Boolean);
    },
    enabled: !!user,
  });

  const { data: myNominations = [] } = useQuery({
    queryKey: ["user-nominations", user?.email],
    queryFn: () => base44.entities.AwardNomination.filter({ 
      $or: [{ nominator_email: user.email }, { nominee_email: user.email }] 
    }),
    enabled: !!user,
  });

  const { data: digitalPurchases = [] } = useQuery({
    queryKey: ["user-digital-purchases", user?.email],
    queryFn: () => base44.entities.DigitalResourcePurchase.filter({ buyer_email: user.email }),
    enabled: !!user,
  });

  const { data: jobOrders = [] } = useQuery({
    queryKey: ["user-job-orders", user?.email],
    queryFn: async () => {
      if (myMemberships.length === 0) return [];
      const ordersPromises = myMemberships.map(m => base44.entities.JobOrder.filter({ org_id: m.org_id }));
      const ordersArrays = await Promise.all(ordersPromises);
      return ordersArrays.flat();
    },
    enabled: !!user && myMemberships.length > 0,
  });

  const queryClient = useQueryClient();
  const { data: allConversations = [] } = useQuery({
    queryKey: ["user-conversations", user?.email],
    queryFn: () => base44.entities.Conversation.filter({}),
    enabled: !!user,
    refetchInterval: 15000,
  });

  useEffect(() => {
    if (!user) return;
    const unsub = base44.entities.Message.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ["user-conversations", user.email] });
    });
    return () => unsub();
  }, [user]);
  
  const myConversations = allConversations.filter(
    (c) => c.participant_emails?.includes(user?.email) && !c.archived_by?.includes(user?.email)
  ).sort((a, b) => new Date(b.last_message_at || b.created_date) - new Date(a.last_message_at || a.created_date));

  const { data: allOrgs = [] } = useQuery({
    queryKey: ["all-orgs-for-dash"],
    queryFn: () => publicList("Organization", {}, "-created_date", 500),
    enabled: !!user,
  });

  const { data: allJobs = [] } = useQuery({
    queryKey: ["all-jobs-for-dash"],
    queryFn: () => base44.entities.Job.filter({ status: "published" }, "-created_date", 500),
    enabled: !!user,
    staleTime: 30000,
  });

  const { data: allEvents = [] } = useQuery({
    queryKey: ["all-events-for-dash"],
    queryFn: () => base44.entities.Event.filter({ status: "published" }, "start_datetime", 500),
    enabled: !!user,
  });

  const { data: allMembers = [] } = useQuery({
    queryKey: ["all-members-dash"],
    queryFn: () => base44.entities.MemberProfile.filter({ status: "approved" }, "-created_date", 200),
    enabled: !!user,
  });

  const { data: allPosts = [] } = useQuery({
    queryKey: ["all-posts-dash"],
    queryFn: () => base44.entities.EditorialStory.filter({ status: "published" }, "-publish_date", 50),
    enabled: !!user,
  });

  const followedOrgs = allOrgs.filter((o) => follows.some((f) => f.org_id === o.id));
  const bookmarkedOrgs = allOrgs.filter((o) => orgBookmarks.some((b) => b.org_id === o.id));
  const myOrgs = allOrgs.filter((o) => myMemberships.some((m) => m.org_id === o.id));
  const savedJobs = allJobs.filter((j) => jobBookmarks.some((b) => b.job_id === j.id));
  const rsvpEvents = allEvents.filter((e) => rsvps.some((r) => r.event_id === e.id));

  const { data: llmRecommendations = [] } = useQuery({
    queryKey: ["llm-recommendations", user?.email],
    queryFn: async () => {
      try {
        const res = await base44.functions.invoke('getRecommendations', {});
        return res.data.recommendations || [];
      } catch (e) {
        console.error(e);
        return [];
      }
    },
    enabled: !!user && !!myProfile,
  });

  // Determine smart recommendations
  const userSkills = myProfile?.skills || [];
  const recommendedJobsLLM = llmRecommendations.filter(r => r._type === 'job');
  
  const userInterests = myProfile?.interests || [];
  const userCareerGoals = myProfile?.career_goals || [];

  const recommendedJobs = allJobs.filter(j => 
    !jobBookmarks.some(b => b.job_id === j.id) &&
    (j.title.toLowerCase().includes(myProfile?.current_title?.toLowerCase() || 'xyz123') ||
     userSkills.some(skill => j.description?.toLowerCase().includes(skill.toLowerCase())) ||
     userInterests.some(interest => j.description?.toLowerCase().includes(interest.toLowerCase()) || j.title?.toLowerCase().includes(interest.toLowerCase())) ||
     userCareerGoals.some(goal => j.description?.toLowerCase().includes(goal.toLowerCase())))
  ).slice(0, 5);

  const recommendedEvents = allEvents.filter(e =>
    !rsvps.some(r => r.event_id === e.id) &&
    userInterests.some(interest => e.description?.toLowerCase().includes(interest.toLowerCase()) || e.title?.toLowerCase().includes(interest.toLowerCase()))
  ).slice(0, 4);

  // Fallback to recent jobs if no semantic matches
  const displayJobs = recommendedJobsLLM.length > 0 ? recommendedJobsLLM : (recommendedJobs.length > 0 ? recommendedJobs : allJobs.slice(0, 5));

  const recommendedConnections = allMembers.filter(m => 
    m.user_email !== user?.email &&
    (m.location === myProfile?.location || 
     m.current_title === myProfile?.current_title ||
     (m.skills || []).some(s => userSkills.includes(s)))
  ).slice(0, 5);

  const displayConnections = recommendedConnections.length > 0 ? recommendedConnections : allMembers.filter(m => m.user_email !== user?.email).slice(0, 5);

  // Orgs hiring now
  const hiringOrgIds = [...new Set(allJobs.map(j => j.org_id))];
  const hiringOrgs = allOrgs.filter(o => hiringOrgIds.includes(o.id)).slice(0, 4);

  // Recommended Content
  const recommendedContent = allPosts.filter(p => 
    (p.tags || []).some(t => userSkills.includes(t)) ||
    userInterests.some(interest => p.body?.toLowerCase().includes(interest.toLowerCase()) || p.title?.toLowerCase().includes(interest.toLowerCase())) ||
    p.category === myProfile?.experience_level
  );
  const displayContent = recommendedContent.length > 0 ? recommendedContent : allPosts.slice(0, 3);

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

      {myProfile && (
        <>
          <OnboardingSurveyModal 
            profile={myProfile} 
            onComplete={() => {
              base44.functions.invoke('getMyMemberProfile', {}).then(r => setMyProfile((r?.data || r)?.profile || null));
            }} 
          />
          <NextStepsWidget 
            myProfile={myProfile} 
            recommendedJobs={displayJobs}
            recommendedConnections={displayConnections}
            hiringOrgs={hiringOrgs}
            recommendedContent={displayContent}
            recommendedEvents={recommendedEvents}
          />
        </>
      )}

      <Tabs defaultValue={defaultTab}>
        <TabsList className="bg-transparent border-b border-black/10 rounded-none w-full justify-start gap-0 h-auto p-0">
          <TabsTrigger value="matches" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <Sparkles className="w-4 h-4 mr-1.5" /> AI Matches
          </TabsTrigger>
          <TabsTrigger value="impact" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <Zap className="w-4 h-4 mr-1.5" /> Impact
          </TabsTrigger>
          <TabsTrigger value="lists" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <FolderOpen className="w-4 h-4 mr-1.5" /> My Lists
          </TabsTrigger>
          <TabsTrigger value="inbox" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <MessageSquare className="w-4 h-4 mr-1.5" /> Inbox ({myConversations.length})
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
          <TabsTrigger value="alerts" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <Bell className="w-4 h-4 mr-1.5" /> Job Alerts
          </TabsTrigger>
          <TabsTrigger value="rsvps" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <Calendar className="w-4 h-4 mr-1.5" /> RSVPs ({rsvpEvents.length})
          </TabsTrigger>
          <TabsTrigger value="referrals" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <Share2 className="w-4 h-4 mr-1.5" /> Refer &amp; Earn
          </TabsTrigger>
          <TabsTrigger value="my-pages" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <Building2 className="w-4 h-4 mr-1.5" /> My Directory Pages
          </TabsTrigger>
          <TabsTrigger value="purchases" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <CreditCard className="w-4 h-4 mr-1.5" /> Purchases
          </TabsTrigger>
          <TabsTrigger value="nominations" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            <Trophy className="w-4 h-4 mr-1.5" /> My Nominations ({myNominations.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="matches" className="py-6">
          <AIMatchmaker user={user} />
        </TabsContent>

        <TabsContent value="impact" className="py-6">
          <ImpactDashboardTab user={user} />
        </TabsContent>

        <TabsContent value="lists" className="py-6">
          <MyLists userEmail={user.email} />
        </TabsContent>

        <TabsContent value="inbox" className="py-6">
          <div className="bg-white border border-black/10 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-black/10 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg">Recent Messages</h3>
                <p className="text-sm text-black/50">Your active conversations</p>
              </div>
              <Button onClick={() => navigate('/Messages')} variant="outline" size="sm">
                View All Messages
              </Button>
            </div>
            <div className="max-h-[400px] overflow-y-auto">
              <ConversationList
                conversations={myConversations.slice(0, 5)}
                selectedId={null}
                onSelect={(convo) => navigate(`/Messages?conversation_id=${convo.id}`)}
                currentUserEmail={user.email}
                unreadMap={{}} // Minimal version for dashboard
                showArchived={false}
                onToggleArchive={() => {}} // Disabled in mini-view
              />
              {myConversations.length === 0 && (
                <div className="p-8 text-center text-black/40">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>No messages yet. Reach out to someone to start networking!</p>
                </div>
              )}
            </div>
          </div>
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

        <TabsContent value="alerts" className="py-6">
          <JobAlertsTab user={user} />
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

        <TabsContent value="referrals" className="py-6">
          <div className="bg-black/5 border border-black/10 rounded-xl p-4 mb-6 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm">Referral Hub</h3>
              <p className="text-xs text-black/50 mt-1">Track your points, invite friends, and redeem for Boost Credits.</p>
            </div>
            <div className="flex gap-2">
              <Link to="/Referral">
                <Button size="sm" className="bg-black text-[#bffa30] hover:bg-black/90 rounded-full text-xs font-bold uppercase tracking-wider">
                  Go to Hub
                </Button>
              </Link>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="my-pages" className="py-6">
          <div className="flex justify-end mb-4">
            <Link to={createPageUrl("WhyListYourOrg")}>
              <Button size="sm" className="bg-black text-white hover:bg-black/80">Add Org Page</Button>
            </Link>
          </div>
          {myProfile && (
            <div className="mb-8">
              <h3 className="font-semibold mb-3 flex items-center gap-2"><User className="w-4 h-4" /> Personal Profile</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <MemberProfileCard profile={myProfile} />
              </div>
            </div>
          )}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2"><Building2 className="w-4 h-4" /> Organization Pages ({myOrgs.length})</h3>
            {myOrgs.length === 0 ? (
              <div className="text-center py-12 text-black/30">
                <Building2 className="w-10 h-10 mx-auto mb-3 opacity-20" />
                <p>You don't have any organization pages yet.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {myOrgs.map((org) => <OrgCard key={org.id} org={org} />)}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="purchases" className="py-6">
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2"><CreditCard className="w-5 h-5 text-black/50" /> Digital Resources</h3>
              {digitalPurchases.length === 0 ? (
                <p className="text-sm text-black/40">No digital resource purchases yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {digitalPurchases.map(purchase => (
                    <div key={purchase.id} className="border border-black/10 rounded-xl p-4 flex flex-col justify-between bg-white">
                      <div>
                        <h4 className="font-bold mb-1">{purchase.resource_title}</h4>
                        <p className="text-sm text-black/50 mb-2">Purchased from {purchase.creator_email}</p>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold bg-green-100 text-green-700 px-2 py-0.5 rounded-full capitalize">{purchase.status}</span>
                          <span className="text-xs font-semibold bg-black/5 text-black/60 px-2 py-0.5 rounded-full">${purchase.amount_paid?.toFixed(2) || '0.00'}</span>
                        </div>
                      </div>
                      <div className="mt-4 pt-3 border-t border-black/5">
                        <Link to={`/DigitalResourceDetail?id=${purchase.resource_id}`} className="text-sm font-bold text-[#144fd9] hover:underline">View Resource</Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2"><Calendar className="w-5 h-5 text-black/50" /> Paid Event Tickets</h3>
              {rsvps.filter(r => r.payment_status === 'paid').length === 0 ? (
                <p className="text-sm text-black/40">No paid event tickets yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {rsvps.filter(r => r.payment_status === 'paid').map(rsvp => (
                    <div key={rsvp.id} className="border border-black/10 rounded-xl p-4 flex flex-col justify-between bg-white">
                      <div>
                        <h4 className="font-bold mb-1">Ticket: {rsvp.ticket_type_name}</h4>
                        <p className="text-sm text-black/50 mb-2">Attendee: {rsvp.attendee_name}</p>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold bg-green-100 text-green-700 px-2 py-0.5 rounded-full capitalize">Paid</span>
                          <span className="text-xs font-semibold bg-black/5 text-black/60 px-2 py-0.5 rounded-full">${rsvp.ticket_price?.toFixed(2) || '0.00'}</span>
                          <span className="text-xs font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200">{rsvp.confirmation_code}</span>
                        </div>
                      </div>
                      <div className="mt-4 pt-3 border-t border-black/5">
                        <Link to="/MyTickets" className="text-sm font-bold text-[#144fd9] hover:underline">View All Tickets</Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="font-semibold text-lg mb-3 flex items-center gap-2"><Briefcase className="w-5 h-5 text-black/50" /> Job Product Orders (Org Admins)</h3>
              {jobOrders.length === 0 ? (
                <p className="text-sm text-black/40">No job product orders yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {jobOrders.map(order => {
                    const org = myOrgs.find(o => o.id === order.org_id);
                    return (
                      <div key={order.id} className="border border-black/10 rounded-xl p-4 flex flex-col justify-between bg-white">
                        <div>
                          <h4 className="font-bold mb-1">{order.product_title || 'Job Posting'}</h4>
                          <p className="text-sm text-black/50 mb-2">For {org?.org_name || order.org_id}</p>
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${order.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>{order.status}</span>
                            <span className="text-xs font-semibold bg-black/5 text-black/60 px-2 py-0.5 rounded-full">${((order.amount_cents || 0) / 100).toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="nominations" className="py-6">
          {myNominations.length === 0 ? (
            <div className="text-center py-12 text-black/30">
              <Trophy className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p>You don't have any award nominations yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {myNominations.map((nom) => (
                <div key={nom.id} className="border border-black/10 p-5 rounded-2xl flex flex-col justify-between h-full bg-white">
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${nom.status === "approved" ? "bg-green-100 text-green-700" : nom.status === "rejected" ? "bg-red-100 text-red-600" : "bg-orange-100 text-orange-700"}`}>
                        {nom.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-lg mb-1">{nom.nominee_name}</h3>
                    <p className="text-sm font-medium text-[#144fd9] mb-3">{nom.category_name}</p>
                    <p className="text-xs text-black/60 mb-2 line-clamp-3">{nom.statement}</p>
                  </div>
                  <div className="mt-4 pt-4 border-t border-black/10 flex gap-2">
                    <Button 
                      variant="outline" 
                      className="w-full gap-2 text-xs font-bold uppercase"
                      onClick={async () => {
                        try {
                          const res = await base44.functions.invoke("exportAwardCertificate", { nomination_id: nom.id }, { responseType: 'blob' });
                          const url = window.URL.createObjectURL(new Blob([res.data]));
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `Certificate_${nom.nominee_name.replace(/\s+/g, '_')}.pdf`;
                          document.body.appendChild(a);
                          a.click();
                          a.remove();
                        } catch (err) {
                          console.error("Export error:", err);
                        }
                      }}
                    >
                      <Download className="w-4 h-4" /> Export Certificate
                    </Button>
                    <NominationSocialShare nomination={nom} variant="button" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

      </Tabs>

      {/* Floating Tour Button */}
      <button
        onClick={() => {
          localStorage.removeItem("tour_completed_home_page_tour_v1");
          navigate("/");
        }}
        className="fixed bottom-6 left-6 z-50 bg-black text-white px-5 py-3 rounded-full font-bold shadow-[4px_4px_0px_0px_rgba(18,204,247,1)] hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(18,204,247,1)] transition-all flex items-center gap-2"
      >
        <PlayCircle className="w-5 h-5 text-[#12ccf7]" /> Take a Tour
      </button>
    </div>
  );
}