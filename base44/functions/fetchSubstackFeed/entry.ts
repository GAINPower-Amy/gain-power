import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

const FEEDS = [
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

async function parseFeed(feed, limit = 3) {
  const res = await fetch(feed.url, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; RSS reader)" },
  });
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
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const limit = body.limit || 3;
    const feedKey = body.feed || null; // optional: fetch just one feed
    const rawUrl = body.url || null; // optional: fetch an arbitrary member-provided feed URL

    let feedsToFetch;
    if (rawUrl) {
      if (!/^https?:\/\//i.test(rawUrl)) {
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
    return Response.json({ error: error.message }, { status: 500 });
  }
});