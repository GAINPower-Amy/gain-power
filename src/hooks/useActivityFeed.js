import { useState, useEffect, useMemo, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { eventImage } from "@/lib/eventImage";
import { toast } from "sonner";

export const FILTERS = [
  { key: "all", label: "Everything" },
  { key: "event", label: "Events" },
  { key: "job", label: "Jobs" },
  { key: "org_post", label: "Dispatches" },
  { key: "post", label: "Community" },
  { key: "newsletter", label: "Newsletters" },
  { key: "member", label: "New Voices" },
];

function stripHtml(html) {
  if (!html) return "";
  const txt = document.createElement("textarea");
  txt.innerHTML = String(html).replace(/<[^>]+>/g, " ");
  return txt.value.replace(/\s+/g, " ").trim();
}

/**
 * Aggregates the six activity content types (jobs, events, dispatches,
 * community posts, new members, award nominations) into one chronological,
 * follow-prioritized stream. Shared by the merged logged-in home feed.
 */
export function useActivityFeed(user) {
  const [filter, setFilter] = useState("all");
  const [rsvpedIds, setRsvpedIds] = useState(new Set());
  const [prefillText, setPrefillText] = useState("");
  const composerRef = useRef(null);
  const queryClient = useQueryClient();

  // Realtime subscriptions — invalidate the relevant query on any change.
  useEffect(() => {
    if (!user) return;
    const unsubs = [
      base44.entities.Job.subscribe(() => queryClient.invalidateQueries({ queryKey: ["activity-jobs"] })),
      base44.entities.Event.subscribe(() => queryClient.invalidateQueries({ queryKey: ["activity-events"] })),
      base44.entities.MemberPost.subscribe(() => queryClient.invalidateQueries({ queryKey: ["activity-mposts"] })),
      base44.entities.Post.subscribe(() => queryClient.invalidateQueries({ queryKey: ["activity-orgposts"] })),
      base44.entities.MemberProfile.subscribe(() => queryClient.invalidateQueries({ queryKey: ["activity-members"] })),
      base44.entities.EventRSVP.subscribe(() => queryClient.invalidateQueries({ queryKey: ["activity-rsvps", user?.email] })),
    ];
    return () => unsubs.forEach((u) => u());
  }, [queryClient, user?.email]);

  const { data: orgFollows = [] } = useQuery({
    queryKey: ["of-activity", user?.email],
    queryFn: () => base44.entities.OrgFollow.filter({ user_email: user.email, type: "follow" }),
    enabled: !!user,
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["activity-jobs"],
    // Career-center imports all share one created_date, so recency has to come from published_at.
    queryFn: () => base44.entities.Job.filter({ status: "published" }, "-published_at", 20),
    enabled: !!user,
  });

  const { data: events = [] } = useQuery({
    queryKey: ["activity-events"],
    // Upcoming only: sorting every published event by start_time filled the first
    // 20 rows with past events, which the upcoming filter below then discarded.
    queryFn: () => base44.entities.Event.filter(
      { status: "published", start_time: { $gte: new Date().toISOString() } },
      "start_time",
      20
    ),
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

  const orgPosts = useMemo(
    () => allOrgPosts.filter((p) => p.tags?.some((t) => t.toLowerCase() === "feed")).slice(0, 20),
    [allOrgPosts]
  );

  const { data: newMembers = [] } = useQuery({
    queryKey: ["activity-members"],
    queryFn: () => base44.entities.MemberProfile.filter({ status: "approved" }, "-created_date", 10),
    enabled: !!user,
  });

  const { data: myRsvps = [] } = useQuery({
    queryKey: ["activity-rsvps", user?.email],
    queryFn: () => base44.entities.EventRSVP.filter({ user_email: user.email }),
    enabled: !!user,
  });

  // GAIN Power's own six Substacks. Same query key and size as the rail widget,
  // so the two read one cached response instead of hitting the feeds twice.
  const { data: newsletterFeeds = [] } = useQuery({
    queryKey: ["substack-feeds", 2],
    queryFn: async () => {
      const res = await base44.functions.invoke("fetchSubstackFeed", { limit: 2 });
      return res.data?.feeds || [];
    },
    enabled: !!user,
    staleTime: 1000 * 60 * 15,
  });

  useEffect(() => {
    if (myRsvps.length) setRsvpedIds(new Set(myRsvps.map((r) => r.event_id)));
  }, [myRsvps]);

  const followedOrgIds = new Set(orgFollows.map((f) => f.org_id));

  const allItems = useMemo(() => {
    if (!user) return [];
    const now = new Date();
    const items = [];

    jobs.forEach((j) => items.push({
      ...j, _type: "job", _date: j.published_at || j.created_date,
      _title: j.title, _body: stripHtml(j.description)?.slice(0, 200),
      _org: j.org_name, _avatar: j.org_logo,
      _link: `/JobDetail?id=${j.id}`,
      _priority: followedOrgIds.has(j.org_id) ? 3 : 1,
      _rich: !!j.org_logo,
    }));

    events.filter((e) => new Date(e.start_time) > now).forEach((e) => items.push({
      ...e, _type: "event", _date: e.created_date,
      _title: e.title, _body: stripHtml(e.description)?.slice(0, 200),
      // Events keep their photo in featured_image (or the share image); the old
      // cover_image lookup never matched, so real event photos never showed.
      _org: e.org_name, _avatar: eventImage(e),
      _link: `/event/${e.id}`,
      _priority: followedOrgIds.has(e.org_id) ? 3 : 2,
      _rich: !!eventImage(e),
    }));

    // One entry per author, newest first. A member posting twice produced two
    // cards with the same photo and the same name, which read as duplicates.
    const seenAuthors = new Set();
    // A paid boost lifts the post to the top of the feed and marks it as promoted.
    const isBoosted = (p) => !!p.boosted_until && new Date(p.boosted_until) > now;
    [...memberPosts]
      .sort((a, b) => {
        const boostDiff = (isBoosted(b) ? 1 : 0) - (isBoosted(a) ? 1 : 0);
        if (boostDiff) return boostDiff;
        return new Date(b.published_at || b.created_date) - new Date(a.published_at || a.created_date);
      })
      .forEach((p) => {
        const key = (p.author_email || p.author_name || "").trim().toLowerCase();
        if (!key || seenAuthors.has(key)) return;
        seenAuthors.add(key);
        const boosted = isBoosted(p);
        items.push({
          ...p, _type: "post", _date: p.published_at || p.created_date,
          _title: p.author_name,
          // The body is the card's only text. The subtitle used to repeat the
          // same opening words directly above it, so one post looked like two.
          _body: p.body ? p.body.replace(/\s+/g, " ").trim().slice(0, 240) : "",
          _org: "",
          _avatar: p.author_headshot,
          _link: `/post/${p.id}?type=member`,
          _priority: boosted ? 5 : 1, _rich: !!p.author_headshot,
          _boosted: boosted,
        });
      });

    orgPosts.forEach((p) => items.push({
      ...p, _type: "org_post", _date: p.published_at || p.created_date,
      _title: p.title, _body: stripHtml(p.excerpt || p.body)?.slice(0, 200),
      _org: p.org_name, _avatar: p.cover_image,
      _link: `/post/${p.id}`,
      _priority: followedOrgIds.has(p.org_id) ? 3 : 2,
      _rich: !!p.cover_image,
    }));

    const twoWeeksAgo = new Date(now - 14 * 24 * 60 * 60 * 1000);
    // One entry per person, earliest first. A member with more than one profile
    // record would otherwise appear several times in a row in the feed.
    const seenMembers = new Set();
    newMembers
      .filter((m) => new Date(m.created_date) > twoWeeksAgo)
      .sort((a, b) => new Date(a.created_date) - new Date(b.created_date))
      .forEach((m) => {
        const key = (m.user_email || m.full_name || "").trim().toLowerCase();
        if (!key || seenMembers.has(key)) return;
        seenMembers.add(key);
        items.push({
          ...m, _type: "member", _date: m.created_date,
          _title: `${m.full_name} joined GAIN Power`,
          _body: m.current_title && m.current_employer ? `${m.current_title} at ${m.current_employer}` : m.bio?.slice(0, 120),
          _avatar: m.headshot,
          _link: `/member/${m.user_email}`,
          _priority: 1, _rich: !!m.headshot,
        });
      });

    // One card per newsletter: the newest post from each publication, so six
    // Substacks add six cards rather than burying everything else in them.
    newsletterFeeds.forEach((feed) => {
      const post = feed.items?.[0];
      if (!post?.link || !post?.pubDate) return;
      const published = new Date(post.pubDate);
      if (Number.isNaN(published.getTime())) return;
      items.push({
        ...post, _type: "newsletter", _date: published.toISOString(),
        _title: post.title, _body: post.excerpt,
        _org: feed.name, _avatar: post.image,
        _link: post.link, _external: true,
        _priority: 1, _rich: !!post.image,
      });
    });

    return items.sort((a, b) => {
      if (b._priority !== a._priority) return b._priority - a._priority;
      return new Date(b._date) - new Date(a._date);
    });
  }, [jobs, events, memberPosts, orgPosts, newMembers, newsletterFeeds, followedOrgIds, user]);

  const filtered = filter === "all" ? allItems : allItems.filter((i) => i._type === filter);

  const handleRsvp = async (event) => {
    if (!user) return;
    await base44.entities.EventRSVP.create({ event_id: event.id, user_email: user.email, rsvp_status: "going" });
    setRsvpedIds((prev) => new Set([...prev, event.id]));
    toast.success("You're going! 🎉");
  };

  return {
    filtered, allItems, filter, setFilter,
    rsvpedIds, handleRsvp,
    prefillText, setPrefillText, composerRef,
    queryClient,
  };
}