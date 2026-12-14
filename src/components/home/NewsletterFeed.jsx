import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { ArrowRight, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { normalizeTitle } from "@/lib/newsletterTitles";

const NEWSLETTER_META = {
  gainpower: { accent: "#144fd9", label: "GAIN Power" },
  jobs: { accent: "#12ccf7", label: "Jobs That Are Left" },
  democracyuniversity: { accent: "#22b370", label: "Democracy University" },
  consultantclass: { accent: "#000000", label: "Consultant Class" },
  rootscamp: { accent: "#bffa30", label: "RootsCamp" },
  amypritchard: { accent: "#8b5cf6", label: "Amy Pritchard" },
};

// Display order on the homepage. The personal newsletter sits last.
const FEED_ORDER = ["gainpower", "jobs", "rootscamp", "consultantclass", "democracyuniversity", "amypritchard"];
const feedRank = (key) => {
  const index = FEED_ORDER.indexOf(key);
  return index === -1 ? FEED_ORDER.length : index;
};

function NewsletterPostCard({ item, accent, sourceName }) {
  if (!item) return null;
  const date = item?.pubDate ? (() => {
    try { return format(new Date(item.pubDate), "MMM d, yyyy"); } catch { return ""; }
  })() : "";

  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col bg-white border border-black/8 rounded-xl overflow-hidden hover:border-black/20 hover:shadow-md transition-all duration-200"
    >
      {item.image && (
        <div className="aspect-[16/9] overflow-hidden bg-black/5">
          <img
            src={item.image}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
      )}
      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-center gap-2 mb-2">
          <span
            className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full"
            style={{ backgroundColor: accent + "22", color: accent }}
          >
            {sourceName}
          </span>
          {date && <span className="text-[10px] text-black/30">{date}</span>}
        </div>
        <h3 className="font-bold text-sm leading-snug line-clamp-2 group-hover:underline text-black">
          {item.title}
        </h3>
        {item.excerpt && (
          <p className="mt-2 text-xs text-black/50 leading-relaxed line-clamp-3">{item.excerpt}</p>
        )}
        <div className="mt-3 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: accent }}>
          Read on Substack <ExternalLink className="w-3 h-3" />
        </div>
      </div>
    </a>
  );
}

export default function NewsletterFeed() {
  const { data, isLoading } = useQuery({
    queryKey: ["substack-feeds"],
    queryFn: async () => {
      const res = await base44.functions.invoke("fetchSubstackFeed", { limit: 4 });
      return res.data;
    },
    staleTime: 1000 * 60 * 15, // cache 15 min
  });

  if (isLoading) {
    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20">
        <div className="flex items-end justify-between mb-8 border-b-2 border-black pb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">From GAIN Power</p>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Newsletters</h2>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(9).fill(0).map((_, i) => (
            <div key={i} className="h-64 bg-black/5 rounded-xl animate-pulse" />
          ))}
        </div>
      </section>
    );
  }

  if (!data?.feeds?.length) return null;

  // Show each headline once, from the feed that appears first.
  const seenTitles = new Set();
  const feeds = [...data.feeds]
    .sort((a, b) => feedRank(a.key) - feedRank(b.key))
    .map((feed) => ({
      ...feed,
      items: (feed.items || []).filter((item) => {
        const title = normalizeTitle(item?.title);
        if (!title || seenTitles.has(title)) return false;
        seenTitles.add(title);
        return true;
      }),
    }))
    .filter((feed) => feed.items.length > 0);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20">
      <div className="flex items-end justify-between mb-8 border-b-2 border-black pb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">From GAIN Power</p>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Newsletters</h2>
        </div>
      </div>

      <div className="space-y-10">
        {feeds.map((feed) => {
          const meta = NEWSLETTER_META[feed.key] || { accent: "#12ccf7", label: feed.name };

          return (
            <div key={feed.key}>
              {/* Feed header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-1 h-6 rounded-full" style={{ backgroundColor: meta.accent }} />
                  <h3 className="font-black text-lg uppercase tracking-tight">{feed.name}</h3>
                </div>
                <a
                  href={feed.homeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-black/40 hover:text-black transition-colors"
                >
                  View All <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {feed.items?.map((item, i) => item ? (
                  <NewsletterPostCard
                    key={i}
                    item={item}
                    accent={meta.accent}
                    sourceName={feed.name}
                  />
                ) : null)}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}