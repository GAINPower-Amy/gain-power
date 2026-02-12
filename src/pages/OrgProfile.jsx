import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2, MapPin, Globe, Linkedin, Twitter, Instagram, Youtube, Link2,
  Mail, Bookmark, Heart, Building2, Users, FileText, Calendar, Briefcase, Flag
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ReactMarkdown from "react-markdown";
import JobCard from "../components/shared/JobCard";
import EventCard from "../components/shared/EventCard";
import PostCard from "../components/shared/PostCard";

const ORG_TYPE_LABELS = {
  political_consulting: "Political Consulting",
  tech_data_vendor: "Tech / Data Vendor",
  creative_media_vendor: "Creative / Media",
  legal_compliance_accounting: "Legal / Compliance",
  fundraising_vendor: "Fundraising",
  field_organizing_vendor: "Field / Organizing",
  training_coaching: "Training / Coaching",
  nonprofit_advocacy: "Nonprofit / Advocacy",
  other: "Other",
};

const VALUES_LABELS = {
  values_pro_democracy: "Pro-Democracy",
  values_reproductive_freedom: "Reproductive Freedom",
  values_union_friendly: "Union-Friendly",
  values_climate_action: "Climate Action",
  values_racial_justice: "Racial Justice",
  values_gender_equity: "Gender Equity",
};

export default function OrgProfile() {
  const urlParams = new URLSearchParams(window.location.search);
  const orgId = urlParams.get("id");
  const [user, setUser] = useState(null);
  const [isFollowed, setIsFollowed] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (auth) setUser(await base44.auth.me());
    })();
  }, []);

  const { data: org, isLoading } = useQuery({
    queryKey: ["org", orgId],
    queryFn: async () => {
      const orgs = await base44.entities.Organization.filter({ id: orgId });
      return orgs[0];
    },
    enabled: !!orgId,
  });

  const { data: teamMembers = [] } = useQuery({
    queryKey: ["team", orgId],
    queryFn: () => base44.entities.TeamMember.filter({ org_id: orgId, is_public: true }, "sort_order"),
    enabled: !!orgId,
  });

  const { data: posts = [] } = useQuery({
    queryKey: ["org-posts", orgId],
    queryFn: () => base44.entities.Post.filter({ org_id: orgId, status: "published" }, "-published_at", 20),
    enabled: !!orgId,
  });

  const { data: events = [] } = useQuery({
    queryKey: ["org-events", orgId],
    queryFn: () => base44.entities.Event.filter({ org_id: orgId, status: "published" }, "start_datetime", 20),
    enabled: !!orgId,
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["org-jobs", orgId],
    queryFn: () => base44.entities.Job.filter({ org_id: orgId, status: "published" }, "-published_at", 20),
    enabled: !!orgId,
  });

  const { data: follows = [] } = useQuery({
    queryKey: ["org-follows", orgId, user?.email],
    queryFn: () => base44.entities.OrgFollow.filter({ org_id: orgId, user_email: user.email }),
    enabled: !!orgId && !!user,
  });

  useEffect(() => {
    if (follows.length) {
      setIsFollowed(follows.some((f) => f.type === "follow"));
      setIsBookmarked(follows.some((f) => f.type === "bookmark"));
    }
  }, [follows]);

  const handleFollow = async () => {
    if (!user) return base44.auth.redirectToLogin();
    if (isFollowed) {
      const f = follows.find((f) => f.type === "follow");
      if (f) await base44.entities.OrgFollow.delete(f.id);
      setIsFollowed(false);
    } else {
      await base44.entities.OrgFollow.create({ org_id: orgId, user_email: user.email, type: "follow" });
      setIsFollowed(true);
    }
  };

  const handleBookmark = async () => {
    if (!user) return base44.auth.redirectToLogin();
    if (isBookmarked) {
      const b = follows.find((f) => f.type === "bookmark");
      if (b) await base44.entities.OrgFollow.delete(b.id);
      setIsBookmarked(false);
    } else {
      await base44.entities.OrgFollow.create({ org_id: orgId, user_email: user.email, type: "bookmark" });
      setIsBookmarked(true);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20">
        <div className="animate-pulse space-y-6">
          <div className="h-48 bg-black/5 rounded-2xl" />
          <div className="h-8 bg-black/5 rounded w-1/3" />
          <div className="h-4 bg-black/5 rounded w-2/3" />
        </div>
      </div>
    );
  }

  if (!org) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <Building2 className="w-12 h-12 text-black/10 mx-auto" />
        <p className="mt-4 text-black/40">Organization not found.</p>
      </div>
    );
  }

  const values = Object.entries(VALUES_LABELS).filter(([key]) => org[key]);
  const socials = [
    { url: org.social_linkedin, icon: Linkedin, label: "LinkedIn" },
    { url: org.social_twitter, icon: Twitter, label: "X / Twitter" },
    { url: org.social_instagram, icon: Instagram, label: "Instagram" },
    { url: org.social_youtube, icon: Youtube, label: "YouTube" },
    { url: org.social_other, icon: Link2, label: "Website" },
  ].filter((s) => s.url);

  return (
    <div>
      {/* Cover */}
      <div className="h-48 md:h-64 bg-black/5 relative">
        {org.cover_image && (
          <img src={org.cover_image} alt="" className="w-full h-full object-cover" />
        )}
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row gap-6 -mt-12 relative z-10">
          <div className="w-24 h-24 rounded-2xl border-4 border-white bg-white shadow-md overflow-hidden shrink-0 flex items-center justify-center">
            {org.logo ? (
              <img src={org.logo} alt={org.org_name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl font-bold text-black/10">{org.org_name?.[0]}</span>
            )}
          </div>
          <div className="flex-1 pt-2 md:pt-8">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl md:text-3xl font-bold">{org.org_name}</h1>
                  {org.is_verified && <CheckCircle2 className="w-6 h-6 text-[#12ccf7]" />}
                </div>
                {org.tagline && <p className="text-black/50 mt-1">{org.tagline}</p>}
                <div className="flex items-center gap-3 mt-3 flex-wrap">
                  <Badge variant="outline" className="border-black/10 text-black/60">
                    {ORG_TYPE_LABELS[org.org_type]}
                  </Badge>
                  {org.primary_location && (
                    <span className="flex items-center gap-1 text-xs text-black/40">
                      <MapPin className="w-3 h-3" /> {org.primary_location}
                    </span>
                  )}
                  {org.remote_only && (
                    <span className="text-xs text-[#00bf63] font-medium">Remote</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {org.website && (
                  <a href={org.website} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm" className="rounded-full">
                      <Globe className="w-4 h-4 mr-1.5" /> Website
                    </Button>
                  </a>
                )}
                <Button variant="outline" size="sm" className="rounded-full" onClick={handleFollow}>
                  <Heart className={`w-4 h-4 mr-1.5 ${isFollowed ? "fill-[#eb00b0] text-[#eb00b0]" : ""}`} />
                  {isFollowed ? "Following" : "Follow"}
                </Button>
                <Button variant="outline" size="icon" className="rounded-full w-9 h-9" onClick={handleBookmark}>
                  <Bookmark className={`w-4 h-4 ${isBookmarked ? "fill-black" : ""}`} />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="about" className="mt-8">
          <TabsList className="bg-transparent border-b border-black/10 rounded-none w-full justify-start gap-0 h-auto p-0">
            {[
              { value: "about", label: "About", icon: Building2 },
              { value: "team", label: "Team", icon: Users, count: teamMembers.length },
              { value: "posts", label: "Posts", icon: FileText, count: posts.length },
              { value: "events", label: "Events", icon: Calendar, count: events.length },
              { value: "jobs", label: "Jobs", icon: Briefcase, count: jobs.length },
            ].map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-3 text-sm font-medium text-black/40 data-[state=active]:text-black"
              >
                {tab.label}
                {tab.count > 0 && (
                  <span className="ml-1.5 text-[10px] bg-black/5 px-1.5 py-0.5 rounded-full">{tab.count}</span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="about" className="py-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              <div className="md:col-span-2 space-y-6">
                {org.about && (
                  <div className="prose prose-sm max-w-none">
                    <ReactMarkdown>{org.about}</ReactMarkdown>
                  </div>
                )}
                {values.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold mb-3">Values Alignment</h3>
                    <div className="flex flex-wrap gap-2">
                      {values.map(([key, label]) => (
                        <Badge key={key} className="bg-[#48f1d0]/10 text-[#00bf63] border-0 font-medium text-xs">
                          {label}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {org.categories?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold mb-3">Categories</h3>
                    <div className="flex flex-wrap gap-2">
                      {org.categories.map((c) => (
                        <Badge key={c} variant="outline" className="border-black/10 text-xs">{c}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {org.tags?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold mb-3">Services & Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {org.tags.map((t) => (
                        <span key={t} className="text-xs bg-black/5 px-2.5 py-1 rounded-full">{t}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="space-y-6">
                {(org.contact_email && org.show_contact_email) && (
                  <div>
                    <h3 className="text-xs font-semibold text-black/40 uppercase tracking-wider mb-2">Contact</h3>
                    <a href={`mailto:${org.contact_email}`} className="flex items-center gap-2 text-sm hover:text-[#144fd9]">
                      <Mail className="w-4 h-4" /> {org.contact_email}
                    </a>
                  </div>
                )}
                {socials.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold text-black/40 uppercase tracking-wider mb-3">Social</h3>
                    <div className="space-y-2">
                      {socials.map((s) => (
                        <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-black/60 hover:text-black">
                          <s.icon className="w-4 h-4" /> {s.label}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  {org.women_owned && <Badge className="bg-[#ffaffc]/20 text-[#eb00b0] border-0 text-xs">Women-Owned</Badge>}
                  {org.bipoc_owned && <Badge className="bg-[#144fd9]/10 text-[#144fd9] border-0 text-xs">BIPOC-Owned</Badge>}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="team" className="py-8">
            {teamMembers.length === 0 ? (
              <p className="text-center py-12 text-black/30">No team members listed yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {teamMembers.map((tm) => (
                  <div key={tm.id} className="border border-black/8 rounded-xl p-5">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
                        {tm.headshot ? (
                          <img src={tm.headshot} alt={tm.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-lg font-bold text-black/15">{tm.name?.[0]}</span>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{tm.name}</p>
                        {tm.title && <p className="text-xs text-black/50">{tm.title}</p>}
                        {tm.pronouns && <p className="text-[10px] text-black/30">{tm.pronouns}</p>}
                      </div>
                    </div>
                    {tm.bio && <p className="text-xs text-black/50 mt-3 leading-relaxed">{tm.bio}</p>}
                    {tm.linkedin_url && (
                      <a href={tm.linkedin_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-[#144fd9] mt-2 hover:underline">
                        <Linkedin className="w-3 h-3" /> LinkedIn
                      </a>
                    )}
                    {tm.is_leadership && (
                      <Badge className="mt-2 bg-[#bffa30]/20 text-black/60 border-0 text-[10px]">Leadership</Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="posts" className="py-8">
            {posts.length === 0 ? (
              <p className="text-center py-12 text-black/30">No posts yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {posts.map((p) => <PostCard key={p.id} post={p} />)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="events" className="py-8">
            {events.length === 0 ? (
              <p className="text-center py-12 text-black/30">No upcoming events.</p>
            ) : (
              <div className="space-y-3">
                {events.map((e) => <EventCard key={e.id} event={e} />)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="jobs" className="py-8">
            {jobs.length === 0 ? (
              <p className="text-center py-12 text-black/30">No open positions.</p>
            ) : (
              <div className="space-y-3">
                {jobs.map((j) => <JobCard key={j.id} job={j} />)}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}