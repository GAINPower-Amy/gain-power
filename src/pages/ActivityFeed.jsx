import React, { useState, useEffect, useMemo, useRef } from "react";
import RecommendedForYou from "../components/feed/RecommendedForYou";
import QuickPostComposer from "../components/feed/QuickPostComposer";
import DailyPrompt from "../components/feed/DailyPrompt";
import PromotedFeedCard from "../components/feed/PromotedFeedCard";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import {
  MapPin, Clock, ArrowRight, Zap, TrendingUp
} from "lucide-react";
import { toast } from "sonner";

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

const TYPE_META = {
  job: { label: "HIRING", accent: "#12ccf7" },
  event: { label: "EVENT", accent: "#eb00b0" },
  post: { label: "COMMUNITY", accent: "#bffa30" },
  org_post: { label: "DISPATCH", accent: "#48f1d0" },
  member: { label: "NEW VOICE", accent: "#ffaffc" },
  nomination: { label: "AWARDS", accent: "#f59e0b" },
};

// Hero / Feature card
function HeroCard({ item, user, onRsvp, rsvpedIds }) {
  const meta = TYPE_META[item._type] || TYPE_META.post;
  return (
    <div className="relative rounded-3xl overflow-hidden border border-black/10 group cursor-pointer mb-2">
      {item._avatar ? (
        <div className="relative h-72 sm:h-96">
          <img src={item._avatar} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
          <div className="absolute inset-0 p-7 flex flex-col justify-end">
            <span className="text-[10px] font-black tracking-[0.2em] mb-3" style={{ color: meta.accent }}>
              {meta.label}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight mb-3 max-w-xl">{item._title}</h2>
            {item._body && <p className="text-white/70 text-sm leading-relaxed line-clamp-2 max-w-lg mb-4">{item._body}</p>}
            <div className="flex items-center gap-3">
              {item._org && <span className="text-white/50 text-xs">{item._org}</span>}
              <span className="text-white/30 text-xs">{timeAgo(item._date)}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 sm:p-10" style={{ background: `linear-gradient(135deg, ${meta.accent}15, #fff)` }}>
          <span className="text-[10px] font-black tracking-[0.2em] mb-4 block" style={{ color: meta.accent }}>{meta.label}</span>
          <h2 className="text-2xl sm:text-3xl font-bold leading-tight mb-3 max-w-xl">{item._title}</h2>
          {item._body && <p className="text-black/50 text-sm leading-relaxed line-clamp-3 max-w-lg mb-4">{item._body}</p>}
          <div className="flex items-center gap-3">
            {item._org && <span className="text-black/40 text-xs">{item._org}</span>}
            <span className="text-black/30 text-xs">{timeAgo(item._date)}</span>
          </div>
        </div>
      )}

      {/* CTA strip */}
      <div className="border-t border-white/10 bg-black/5 backdrop-blur-sm flex items-center justify-between px-6 py-3">
        <span className="text-xs text-black/40">
          {item._type === "event" && item.start_datetime && (
            <span className="flex items-center gap-1.5"><Clock className="w-3 h-3" />{new Date(item.start_datetime).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</span>
          )}
          {item._type === "job" && item.location && (
            <span className="flex items-center gap-1.5"><MapPin className="w-3 h-3" />{item.location}</span>
          )}
        </span>
        <div className="flex gap-2">
          {item._type === "event" && (
            rsvpedIds.has(item.id)
              ? <span className="text-xs text-green-600 font-semibold">✓ Going</span>
              : <button onClick={() => onRsvp(item)} className="text-xs font-bold px-4 py-1.5 rounded-full text-white" style={{ background: meta.accent === "#bffa30" ? "#000" : meta.accent }}>RSVP →</button>
          )}
          {item._type === "nomination" && (
            <Link to={createPageUrl("AwardVote")}>
              <button className="text-xs font-bold px-4 py-1.5 rounded-full bg-amber-400 text-black">Vote Now →</button>
            </Link>
          )}
          {item._link && (
            <Link to={item._link}>
              <button className="text-xs font-bold text-black/50 hover:text-black flex items-center gap-1">Read <ArrowRight className="w-3 h-3" /></button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

// Compact bite-size card
function BiteCard({ item, user, onRsvp, rsvpedIds }) {
  const meta = TYPE_META[item._type] || TYPE_META.post;
  return (
    <div className="border border-black/8 rounded-2xl p-5 hover:border-black/25 transition-all bg-white flex flex-col h-full">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[9px] font-black tracking-[0.2em]" style={{ color: meta.accent === "#bffa30" ? "#666" : meta.accent }}>
          {meta.label}
        </span>
        <span className="text-[10px] text-black/25 ml-auto shrink-0">{timeAgo(item._date)}</span>
      </div>

      {item._avatar && (
        <img src={item._avatar} alt="" className="w-full h-28 object-cover rounded-xl mb-3" />
      )}

      <p className="font-bold text-sm leading-snug mb-1.5 flex-1">{item._title}</p>
      {item._org && <p className="text-[11px] text-black/35 mb-2">{item._org}</p>}
      {item._body && <p className="text-xs text-black/45 line-clamp-2 leading-relaxed mb-3">{item._body}</p>}

      {item._type === "event" && item.start_datetime && (
        <p className="text-[10px] text-black/35 flex items-center gap-1 mb-3">
          <Clock className="w-3 h-3" />
          {new Date(item.start_datetime).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
        </p>
      )}
      {item._type === "job" && item.location && (
        <p className="text-[10px] text-black/35 flex items-center gap-1 mb-3"><MapPin className="w-3 h-3" />{item.location}</p>
      )}

      <div className="flex items-center gap-2 mt-auto pt-2 border-t border-black/5">
        {item._type === "event" && (
          rsvpedIds.has(item.id)
            ? <span className="text-[11px] text-green-600 font-semibold">✓ Going</span>
            : <button onClick={() => onRsvp(item)} className="text-[11px] font-bold px-3 py-1 rounded-full text-white" style={{ background: meta.accent === "#bffa30" ? "#000" : meta.accent }}>RSVP</button>
        )}
        {item._type === "nomination" && (
          <Link to={createPageUrl("AwardVote")}>
            <button className="text-[11px] font-bold px-3 py-1 rounded-full bg-amber-400 text-black">Vote</button>
          </Link>
        )}
        {item._link && (
          <Link to={item._link} className="text-[11px] font-semibold text-black/40 hover:text-black flex items-center gap-0.5 ml-auto">
            Read more <ArrowRight className="w-3 h-3" />
          </Link>
        )}
      </div>
    </div>
  );
}

// Inline ticker / quick bite (single-line)
function TickerItem({ item }) {
  const meta = TYPE_META[item._type] || TYPE_META.post;
  return (
    <div className="flex items-center gap-3 py-3 border-b border-black/5 last:border-0">
      <span className="text-[9px] font-black tracking-widest shrink-0 w-20 text-right" style={{ color: meta.accent === "#bffa30" ? "#999" : meta.accent }}>
        {meta.label}
      </span>
      <div className="w-px h-4 bg-black/10 shrink-0" />
      <p className="text-sm font-medium flex-1 truncate">{item._title}</p>
      {item._org && <span className="text-xs text-black/30 shrink-0 hidden sm:block">{item._org}</span>}
      <span className="text-[10px] text-black/25 shrink-0">{timeAgo(item._date)}</span>
      {item._link && (
        <Link to={item._link} className="shrink-0">
          <ArrowRight className="w-3.5 h-3.5 text-black/25 hover:text-black transition-colors" />
        </Link>
      )}
    </div>
  );
}

export default function ActivityFeed() {
  const [user, setUser] = useState(null);
  const [filter, setFilter] = useState("all");
  const [rsvpedIds, setRsvpedIds] = useState(new Set());
  const [prefillText, setPrefillText] = useState("");
  const composerRef = useRef(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const unsubJobs = base44.entities.Job.subscribe(() => queryClient.invalidateQueries({ queryKey: ["activity-jobs"] }));
    const unsubEvents = base44.entities.Event.subscribe(() => queryClient.invalidateQueries({ queryKey: ["activity-events"] }));
    const unsubMPosts = base44.entities.MemberPost.subscribe(() => queryClient.invalidateQueries({ queryKey: ["activity-mposts"] }));
    const unsubPosts = base44.entities.Post.subscribe(() => queryClient.invalidateQueries({ queryKey: ["activity-orgposts"] }));
    const unsubMembers = base44.entities.MemberProfile.subscribe(() => queryClient.invalidateQueries({ queryKey: ["activity-members"] }));
    const unsubNoms = base44.entities.AwardNomination.subscribe(() => queryClient.invalidateQueries({ queryKey: ["activity-nominations"] }));
    const unsubRsvps = base44.entities.EventRSVP.subscribe(() => queryClient.invalidateQueries({ queryKey: ["activity-rsvps", user?.email] }));
    
    return () => {
      unsubJobs();
      unsubEvents();
      unsubMPosts();
      unsubPosts();
      unsubMembers();
      unsubNoms();
      unsubRsvps();
    };
  }, [queryClient, user?.email]);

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
    queryFn: () => base44.entities.Job.filter({ status: "published" }, "-created_date", 20),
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

  const { data: allOrgPosts = [] } = useQuery({
    queryKey: ["activity-orgposts"],
    queryFn: () => base44.entities.Post.filter({ status: "published" }, "-published_at", 100),
    enabled: !!user,
  });

  const orgPosts = useMemo(() => {
    return allOrgPosts.filter(p => p.tags?.some(t => t.toLowerCase() === "feed")).slice(0, 20);
  }, [allOrgPosts]);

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
  });

  useEffect(() => {
    if (myRsvps.length) setRsvpedIds(new Set(myRsvps.map((r) => r.event_id)));
  }, [myRsvps]);

  const followedOrgIds = new Set(orgFollows.map((f) => f.org_id));

  const allItems = useMemo(() => {
    const now = new Date();
    const items = [];

    jobs.forEach((j) => items.push({
      ...j, _type: "job", _date: j.created_date,
      _title: j.title, _body: j.description?.slice(0, 200),
      _org: j.org_name, _avatar: j.org_logo,
      _link: `/JobDetail?id=${j.id}`,
      _priority: followedOrgIds.has(j.org_id) ? 3 : 1,
      _rich: !!j.org_logo,
    }));

    events.filter((e) => new Date(e.start_datetime) > now).forEach((e) => items.push({
      ...e, _type: "event", _date: e.created_date,
      _title: e.title, _body: e.description?.slice(0, 200),
      _org: e.org_name, _avatar: e.cover_image,
      _link: `/EventDetail?id=${e.id}`,
      _priority: followedOrgIds.has(e.org_id) ? 3 : 2,
      _rich: !!e.cover_image,
    }));

    memberPosts.forEach((p) => items.push({
      ...p, _type: "post", _date: p.published_at || p.created_date,
      _title: p.author_name, _body: p.body?.slice(0, 240),
      _avatar: p.author_headshot,
      _link: `/PostDetail?id=${p.id}&type=member`,
      _priority: 1, _rich: !!p.author_headshot,
    }));

    orgPosts.forEach((p) => items.push({
      ...p, _type: "org_post", _date: p.published_at || p.created_date,
      _title: p.title, _body: p.excerpt || p.body?.slice(0, 200),
      _org: p.org_name, _avatar: p.cover_image,
      _link: `/PostDetail?id=${p.id}`,
      _priority: followedOrgIds.has(p.org_id) ? 3 : 2,
      _rich: !!p.cover_image,
    }));

    const twoWeeksAgo = new Date(now - 14 * 24 * 60 * 60 * 1000);
    newMembers.filter((m) => new Date(m.created_date) > twoWeeksAgo).forEach((m) => items.push({
      ...m, _type: "member", _date: m.created_date,
      _title: `${m.full_name} joined GAIN Power`,
      _body: m.current_title && m.current_employer ? `${m.current_title} at ${m.current_employer}` : m.bio?.slice(0, 120),
      _avatar: m.headshot,
      _link: `/member/${m.user_email}`,
      _priority: 1, _rich: !!m.headshot,
    }));

    nominations.forEach((n) => items.push({
      ...n, _type: "nomination", _date: n.created_date,
      _title: `${n.nominee_name} nominated for ${n.category_name}`,
      _body: n.statement?.slice(0, 200),
      _avatar: n.nominee_headshot,
      _priority: 2, _rich: !!n.nominee_headshot,
    }));

    return items.sort((a, b) => {
      if (b._priority !== a._priority) return b._priority - a._priority;
      return new Date(b._date) - new Date(a._date);
    });
  }, [jobs, events, memberPosts, orgPosts, newMembers, nominations, followedOrgIds]);

  const filtered = filter === "all" ? allItems : allItems.filter((i) => i._type === filter);

  // Split into editorial sections
  const hero = filtered[0];
  const features = filtered.slice(1, 5); // 2x2 grid
  const ticker = filtered.slice(5, 11);  // quick-scan list
  const moreCards = filtered.slice(11, 17); // second grid

  const handleRsvp = async (event) => {
    if (!user) return;
    await base44.entities.EventRSVP.create({ event_id: event.id, user_email: user.email, rsvp_status: "going" });
    setRsvpedIds((prev) => new Set([...prev, event.id]));
    toast.success("You're going! 🎉");
  };

  const FILTERS = [
    { key: "all", label: "Everything" },
    { key: "event", label: "Events" },
    { key: "job", label: "Jobs" },
    { key: "org_post", label: "Dispatches" },
    { key: "post", label: "Community" },
    { key: "nomination", label: "Awards" },
    { key: "member", label: "New Voices" },
  ];

  if (!user) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" />
    </div>
  );

  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

      {/* Masthead */}
      <div className="border-b-2 border-black pb-4 mb-6">
        <div className="flex items-end justify-between flex-wrap gap-3">
          <div>
            <p className="text-[10px] font-black tracking-[0.3em] text-black/30 mb-1 uppercase">GAIN Power</p>
            <h1 className="text-4xl sm:text-5xl font-black leading-none tracking-tight">What's Happening</h1>
          </div>
          <div className="text-right">
            <p className="text-xs text-black/35">{today}</p>
            <div className="flex items-center gap-1.5 mt-1 justify-end">
              <TrendingUp className="w-3 h-3 text-black/25" />
              <span className="text-xs text-black/35">{allItems.length} updates today</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Post Composer */}
      <div ref={composerRef} className="mb-4">
        <QuickPostComposer
          user={user}
          prefillText={prefillText}
          onPostCreated={() => {
            setPrefillText("");
            queryClient.invalidateQueries({ queryKey: ["activity-mposts"] });
          }}
        />
      </div>

      {/* Daily Prompt */}
      <DailyPrompt
        className="mb-6"
        onUsePrompt={(text) => {
          setPrefillText(text);
          setTimeout(() => composerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
        }}
      />

      {/* Filter bar */}
      <div className="flex gap-0 flex-wrap mb-8 border-b border-black/8 pb-1">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-4 py-2 text-xs font-bold tracking-wide transition-all border-b-2 -mb-px ${
              filter === key ? "border-black text-black" : "border-transparent text-black/35 hover:text-black"
            }`}
          >
            {label.toUpperCase()}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-24 text-black/25">
          <p className="text-lg font-bold mb-1">Nothing here yet</p>
          <p className="text-sm">Check back soon or try a different filter</p>
        </div>
      ) : (
        <div className="space-y-10">

          {/* Personalized recommendations */}
          <RecommendedForYou user={user} />

          {/* Hero feature */}
          {hero && <HeroCard item={hero} user={user} onRsvp={handleRsvp} rsvpedIds={rsvpedIds} />}

          {/* 2x2 Feature Grid */}
          {features.length > 0 && (
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-[10px] font-black tracking-[0.25em] text-black/30">FEATURED</span>
                <div className="flex-1 h-px bg-black/8" />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {features.map((item, i) => (
                  <React.Fragment key={`${item._type}-${item.id}`}>
                    <BiteCard item={item} user={user} onRsvp={handleRsvp} rsvpedIds={rsvpedIds} />
                    {i === 1 && <PromotedFeedCard index={0} />}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          {/* Quick Scan / Ticker */}
          {ticker.length > 0 && (
            <div className="border border-black/8 rounded-2xl overflow-hidden">
              <div className="bg-black px-5 py-3 flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-[#bffa30]" />
                <span className="text-[10px] font-black tracking-[0.25em] text-white/70">QUICK SCAN</span>
              </div>
              <div className="px-5 divide-y divide-black/5">
                {ticker.map((item) => (
                  <TickerItem key={`${item._type}-${item.id}`} item={item} />
                ))}
              </div>
            </div>
          )}

          {/* More stories */}
          {moreCards.length > 0 && (
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-[10px] font-black tracking-[0.25em] text-black/30">MORE STORIES</span>
                <div className="flex-1 h-px bg-black/8" />
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {moreCards.map((item, i) => (
                  <React.Fragment key={`${item._type}-${item.id}`}>
                    <BiteCard item={item} user={user} onRsvp={handleRsvp} rsvpedIds={rsvpedIds} />
                    {(i + 1) % 3 === 0 && <PromotedFeedCard index={Math.floor((i + 1) / 3)} />}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}