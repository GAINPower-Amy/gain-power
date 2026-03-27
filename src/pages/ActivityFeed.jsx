import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import {
  Briefcase, Calendar, MessageSquare, Users, Award, Megaphone,
  MapPin, Clock, ExternalLink, ChevronRight, Zap, Star
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const ITEM_TYPES = {
  job: { label: "New Job", color: "bg-blue-50 text-blue-700 border-blue-100", icon: Briefcase },
  event: { label: "Event", color: "bg-purple-50 text-purple-700 border-purple-100", icon: Calendar },
  post: { label: "Post", color: "bg-black/5 text-black/60 border-black/10", icon: MessageSquare },
  member: { label: "New Member", color: "bg-[#bffa30]/20 text-black/70 border-[#bffa30]/30", icon: Users },
  nomination: { label: "Vote Now", color: "bg-yellow-50 text-yellow-700 border-yellow-100", icon: Award },
  org_post: { label: "Announcement", color: "bg-emerald-50 text-emerald-700 border-emerald-100", icon: Megaphone },
};

function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function ActivityItem({ item, user, onRsvp, rsvpedIds }) {
  const cfg = ITEM_TYPES[item._type] || ITEM_TYPES.post;
  const Icon = cfg.icon;

  return (
    <div className="border border-black/8 rounded-2xl p-5 hover:border-black/20 transition-colors bg-white group">
      <div className="flex items-start gap-3">
        {/* Avatar / Icon */}
        <div className="shrink-0">
          {item._avatar ? (
            <img src={item._avatar} className="w-10 h-10 rounded-xl object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-black/5 flex items-center justify-center">
              <Icon className="w-5 h-5 text-black/30" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          {/* Header row */}
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${cfg.color}`}>
              {cfg.label}
            </span>
            <span className="text-xs text-black/30">{timeAgo(item._date)}</span>
            {item._org && <span className="text-xs text-black/40 truncate">· {item._org}</span>}
          </div>

          {/* Title */}
          <p className="font-semibold text-sm leading-snug mb-1">{item._title}</p>

          {/* Body / meta */}
          {item._body && (
            <p className="text-sm text-black/50 line-clamp-2 leading-relaxed">{item._body}</p>
          )}

          {/* Event meta */}
          {item._type === "event" && (
            <div className="flex items-center gap-3 mt-2 text-xs text-black/40">
              {item.start_datetime && (
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(item.start_datetime).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                </span>
              )}
              {item.location_text && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {item.location_text}
                </span>
              )}
            </div>
          )}

          {/* Job meta */}
          {item._type === "job" && (
            <div className="flex items-center gap-3 mt-2 text-xs text-black/40">
              {item.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{item.location}</span>}
              {item.job_type && <span className="capitalize">{item.job_type.replace(/_/g, " ")}</span>}
              {item.salary_range && <span>{item.salary_range}</span>}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2 mt-3">
            {item._type === "event" && (
              rsvpedIds.has(item.id) ? (
                <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                  ✓ You're going
                </span>
              ) : (
                <Button size="sm" onClick={() => onRsvp(item)} className="h-7 text-xs rounded-full bg-black text-white hover:bg-black/80">
                  RSVP
                </Button>
              )
            )}
            {item._link && (
              <Link to={item._link}>
                <Button variant="ghost" size="sm" className="h-7 text-xs rounded-full text-black/50 hover:text-black">
                  View <ChevronRight className="w-3 h-3 ml-0.5" />
                </Button>
              </Link>
            )}
            {item._type === "nomination" && (
              <Link to={createPageUrl("AwardVote")}>
                <Button size="sm" className="h-7 text-xs rounded-full bg-yellow-400 text-black hover:bg-yellow-300">
                  <Star className="w-3 h-3 mr-1" /> Cast Your Vote
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ActivityFeed() {
  const [user, setUser] = useState(null);
  const [filter, setFilter] = useState("all");
  const [rsvpedIds, setRsvpedIds] = useState(new Set());

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      const me = await base44.auth.me();
      setUser(me);
    })();
  }, []);

  const { data: orgFollows = [] } = useQuery({
    queryKey: ["of-activity", user?.email],
    queryFn: () => base44.entities.OrgFollow.filter({ user_email: user.email, type: "follow" }),
    enabled: !!user,
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["activity-jobs"],
    queryFn: () => base44.entities.Job.filter({ status: "active" }, "-created_date", 20),
    enabled: !!user,
  });

  const { data: events = [] } = useQuery({
    queryKey: ["activity-events"],
    queryFn: () => base44.entities.Event.filter({ status: "published" }, "start_datetime", 20),
    enabled: !!user,
  });

  const { data: memberPosts = [] } = useQuery({
    queryKey: ["activity-mposts"],
    queryFn: () => base44.entities.MemberPost.filter({ status: "published" }, "-published_at", 30),
    enabled: !!user,
  });

  const { data: orgPosts = [] } = useQuery({
    queryKey: ["activity-orgposts"],
    queryFn: () => base44.entities.Post.filter({ status: "published" }, "-published_at", 20),
    enabled: !!user,
  });

  const { data: newMembers = [] } = useQuery({
    queryKey: ["activity-members"],
    queryFn: () => base44.entities.MemberProfile.filter({ status: "approved" }, "-created_date", 10),
    enabled: !!user,
  });

  const { data: nominations = [] } = useQuery({
    queryKey: ["activity-nominations"],
    queryFn: () => base44.entities.AwardNomination.filter({ status: "approved" }, "-created_date", 10),
    enabled: !!user,
  });

  const { data: myRsvps = [] } = useQuery({
    queryKey: ["activity-rsvps", user?.email],
    queryFn: () => base44.entities.EventRSVP.filter({ user_email: user.email }),
    enabled: !!user,
    onSuccess: (data) => setRsvpedIds(new Set(data.map((r) => r.event_id))),
  });

  useEffect(() => {
    if (myRsvps.length) setRsvpedIds(new Set(myRsvps.map((r) => r.event_id)));
  }, [myRsvps]);

  const followedOrgIds = new Set(orgFollows.map((f) => f.org_id));

  const feedItems = useMemo(() => {
    const now = new Date();
    const items = [];

    // Jobs — prioritize followed orgs
    jobs.forEach((j) => {
      items.push({
        ...j,
        _type: "job",
        _date: j.created_date,
        _title: j.title,
        _body: j.description?.slice(0, 120),
        _org: j.org_name,
        _avatar: j.org_logo,
        _link: `/JobDetail?id=${j.id}`,
        _priority: followedOrgIds.has(j.org_id) ? 2 : 1,
      });
    });

    // Upcoming events
    events.filter((e) => new Date(e.start_datetime) > now).forEach((e) => {
      items.push({
        ...e,
        _type: "event",
        _date: e.created_date,
        _title: e.title,
        _body: e.description?.slice(0, 120),
        _org: e.org_name,
        _avatar: e.cover_image,
        _link: `/EventDetail?id=${e.id}`,
        _priority: followedOrgIds.has(e.org_id) ? 2 : 1,
      });
    });

    // Member posts
    memberPosts.forEach((p) => {
      items.push({
        ...p,
        _type: "post",
        _date: p.published_at || p.created_date,
        _title: p.author_name,
        _body: p.body?.slice(0, 160),
        _avatar: p.author_headshot,
        _link: `/PostDetail?id=${p.id}&type=member`,
        _priority: 1,
      });
    });

    // Org announcements
    orgPosts.forEach((p) => {
      items.push({
        ...p,
        _type: "org_post",
        _date: p.published_at || p.created_date,
        _title: p.title,
        _body: p.excerpt || p.body?.slice(0, 120),
        _org: p.org_name,
        _avatar: p.cover_image,
        _link: `/PostDetail?id=${p.id}`,
        _priority: followedOrgIds.has(p.org_id) ? 2 : 1,
      });
    });

    // New members (last 14 days)
    const twoWeeksAgo = new Date(now - 14 * 24 * 60 * 60 * 1000);
    newMembers.filter((m) => new Date(m.created_date) > twoWeeksAgo).forEach((m) => {
      items.push({
        ...m,
        _type: "member",
        _date: m.created_date,
        _title: `${m.full_name} joined GAIN Power`,
        _body: m.current_title && m.current_employer ? `${m.current_title} at ${m.current_employer}` : m.bio?.slice(0, 100),
        _avatar: m.headshot,
        _link: `/member/${m.user_email}`,
        _priority: 1,
      });
    });

    // Active nominations
    nominations.forEach((n) => {
      items.push({
        ...n,
        _type: "nomination",
        _date: n.created_date,
        _title: `${n.nominee_name} nominated for ${n.category_name}`,
        _body: n.statement?.slice(0, 120),
        _avatar: n.nominee_headshot,
        _priority: 1,
      });
    });

    // Sort: priority desc, then date desc
    return items.sort((a, b) => {
      if (b._priority !== a._priority) return b._priority - a._priority;
      return new Date(b._date) - new Date(a._date);
    });
  }, [jobs, events, memberPosts, orgPosts, newMembers, nominations, followedOrgIds]);

  const filtered = filter === "all" ? feedItems : feedItems.filter((i) => i._type === filter);

  const handleRsvp = async (event) => {
    if (!user) return;
    await base44.entities.EventRSVP.create({
      event_id: event.id,
      user_email: user.email,
      rsvp_status: "going",
    });
    setRsvpedIds((prev) => new Set([...prev, event.id]));
    toast.success("You're going! 🎉");
  };

  const FILTERS = [
    { key: "all", label: "All" },
    { key: "event", label: "Events" },
    { key: "job", label: "Jobs" },
    { key: "post", label: "Posts" },
    { key: "org_post", label: "Announcements" },
    { key: "member", label: "New Members" },
    { key: "nomination", label: "Awards" },
  ];

  if (!user) return <div className="flex items-center justify-center min-h-[50vh]"><div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-[#bffa30] rounded-xl flex items-center justify-center shrink-0">
          <Zap className="w-5 h-5 text-black" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">What's Happening</h1>
          <p className="text-sm text-black/40">Jobs, events, posts & more — personalized for you</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap mb-6 -mx-1 px-1 overflow-x-auto pb-1">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap transition-all ${
              filter === key ? "bg-black text-white border-black" : "border-black/15 text-black/50 hover:border-black/30"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Follow prompt */}
      {orgFollows.length === 0 && (
        <div className="border border-black/8 rounded-2xl p-4 mb-6 flex items-center justify-between gap-4 bg-black/[0.01]">
          <div>
            <p className="text-sm font-semibold">Personalize your feed</p>
            <p className="text-xs text-black/40 mt-0.5">Follow orgs and people to surface their content first</p>
          </div>
          <Link to={createPageUrl("Directory")}>
            <Button size="sm" variant="outline" className="rounded-full shrink-0">Browse Orgs</Button>
          </Link>
        </div>
      )}

      {/* Feed */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-black/30">Nothing here yet — check back soon!</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <ActivityItem
              key={`${item._type}-${item.id}`}
              item={item}
              user={user}
              onRsvp={handleRsvp}
              rsvpedIds={rsvpedIds}
            />
          ))}
        </div>
      )}
    </div>
  );
}