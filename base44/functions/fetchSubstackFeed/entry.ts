import { assertPublicUrlResolvable } from '../../shared/security.ts';
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { enforcePublicAccess } from '../../shared/abuseGuard.ts';

const FEEDS = [
  {
    key: "amypritchard",
    name: "Amy Pritchard",
    url: "https://amypritchard.substack.com/feed",
    color: "#12ccf7",
    homeUrl: "https://amypritchard.substack.com",
  },
  {
    key: "gainpower",
    name: "GAIN Power",
    url: "https://gainpower.substack.com/feed",
    color: "#144fd9",
    homeUrl: "https://gainpower.substack.com",
  },
  {
    key: "jobs",
    name: "Jobs That Are Left",
    url: "https://www.jobsthatareleft.org/feed",
    color: "#12ccf7",
    homeUrl: "https://www.jobsthatareleft.org",
  },
  {
    key: "democracyuniversity",
    name: "Democracy University",
    url: "https://democracyuniversity.substack.com/feed",
    color: "#00bf63",
    homeUrl: "https://democracyuniversity.substack.com",
  },
  {
    key: "consultantclass",
    name: "Consultant Class",
    url: "https://consultantclass.substack.com/feed",
    color: "#eb00b0",
    homeUrl: "https://consultantclass.substack.com",
  },
  {
    key: "rootscamp",
    name: "RootsCamp",
    url: "https://www.rootscamp.com/feed",
    color: "#bffa30",
    homeUrl: "https://www.rootscamp.com",
  },
];

const MAX_REDIRECTS = 3;

// Fetch a feed while refusing to follow redirects onto private/loopback hosts.
// Every hop (initial URL included) is validated with the authoritative SSRF
// guard, which also resolves DNS and fails closed — closing the DNS-rebinding
// bypass that a plain hostname-string check leaves open.
async function safeFetch(startUrl) {
  let current = await assertPublicUrlResolvable(startUrl);
  if (!current) throw new Error("blocked");
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const res = await fetch(current, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; RSS reader)" },
      redirect: "manual",
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) throw new Error("blocked");
      let next = null;
      try { next = new URL(loc, current).toString(); } catch { next = null; }
      const safeNext = next ? await assertPublicUrlResolvable(next) : null;
      if (!safeNext) throw new Error("blocked");
      current = safeNext;
      continue;
    }
    return res;
  }
  throw new Error("blocked");
}

async function parseFeed(feed, limit = 3) {
  const res = await safeFetch(feed.url);
  const xml = await res.text();

  // Parse items with regex
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;

  while ((match = itemRegex.exec(xml)) !== null && items.length < limit) {
    const block = match[1];

    const title = (block.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/) ||
      block.match(/<title>(.*?)<\/title>/))?.[1]?.trim() || "";

    const link = (block.match(/<link>(.*?)<\/link>/) ||
      block.match(/<link\s+href="(.*?)"/))?.[1]?.trim() || "";

    const pubDate = block.match(/<pubDate>(.*?)<\/pubDate>/)?.[1]?.trim() || "";

    const descRaw = (block.match(/<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>/) ||
      block.match(/<description>([\s\S]*?)<\/description>/))?.[1]?.trim() || "";

    // Strip HTML tags for excerpt
    const excerpt = descRaw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160);

    // Try to find image — Substack puts it in description as an <img> inside an <a>
    const image =
      block.match(/<media:content[^>]+url="([^"]+)"/)?.[1] ||
      block.match(/<media:thumbnail[^>]+url="([^"]+)"/)?.[1] ||
      block.match(/<enclosure[^>]+url="([^"]+)"/)?.[1] ||
      descRaw.match(/src="(https:\/\/substackcdn\.com[^"]+)"/)?.[1] ||
      descRaw.match(/src="(https:\/\/substack-post-media[^"]+)"/)?.[1] ||
      descRaw.match(/<img[^>]+src="([^"]+)"/)?.[1] ||
      null;

    if (title && link) {
      items.push({ title, link, pubDate, excerpt, image });
    }
  }

  return {
    key: feed.key,
    name: feed.name,
    color: feed.color,
    homeUrl: feed.homeUrl,
    items,
  };
}

Deno.serve(async (req) => {
  try {
    // Public page feed: throttled per caller so it cannot be used as an open fetch proxy.
    const guard = await enforcePublicAccess(createClientFromRequest(req), {
      req, requestType: "substack_feed", maxRequests: 90, windowMs: 10 * 60 * 1000,
      restrictedMaxRequests: 15, allowSearchCrawlers: true,
    });
    if (!guard.allowed) {
      return Response.json({ feeds: [] }, { status: guard.status });
    }

    const body = await req.json().catch(() => ({}));
    const limit = body.limit || 3;
    const feedKey = body.feed || null; // optional: fetch just one feed
    const rawUrl = body.url || null; // optional: fetch an arbitrary member-provided feed URL

    let feedsToFetch;
    if (rawUrl) {
      // Only public http(s) hosts may be fetched server-side.
      if (!(await assertPublicUrlResolvable(rawUrl))) {
        return Response.json({ error: "Invalid feed URL" }, { status: 400 });
      }
      const url = rawUrl.endsWith("/feed") ? rawUrl : `${rawUrl.replace(/\/$/, "")}/feed`;
      let label = "Newsletter";
      let homeUrl = rawUrl;
      try {
        const u = new URL(rawUrl);
        label = u.hostname.replace(/^www\./, "");
        homeUrl = `${u.protocol}//${u.host}`;
      } catch {}
      feedsToFetch = [{ key: "custom", name: label, url, color: "#ff6719", homeUrl }];
    } else {
      feedsToFetch = feedKey
        ? FEEDS.filter((f) => f.key === feedKey)
        : FEEDS;
    }

    const results = await Promise.all(feedsToFetch.map((f) => parseFeed(f, limit)));

    return Response.json({ feeds: results });
  } catch (error) {
    // Never echo fetch errors (they expose internal host/port probing results).
    console.error("fetchSubstackFeed error:", error?.message || error);
    return Response.json({ error: "Unable to load feed" }, { status: 502 });
  }
});