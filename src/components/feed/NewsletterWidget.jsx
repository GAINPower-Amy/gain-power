import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Mail, ArrowRight } from "lucide-react";
import { normalizeTitle } from "@/lib/newsletterTitles";

function shortDate(value) {
  const when = new Date(value);
  if (Number.isNaN(when.getTime())) return "";
  return when.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/**
 * Right-rail widget: the newest post from each of GAIN Power's own Substacks.
 * Reads the same feed the homepage newsletters section uses.
 */
export default function NewsletterWidget() {
  const { data: feeds = [], isLoading } = useQuery({
    queryKey: ["substack-feeds", 2],
    queryFn: async () => {
      const res = await base44.functions.invoke("fetchSubstackFeed", { limit: 2 });
      return res.data?.feeds || [];
    },
    staleTime: 1000 * 60 * 15,
  });

  // One headline cross-posted to several newsletters would otherwise repeat here.
  const seenTitles = new Set();
  const latest = feeds
    .map((feed) => ({ ...feed, post: feed.items?.[0] }))
    .filter((feed) => {
      if (!feed.post?.link) return false;
      const title = normalizeTitle(feed.post.title);
      if (!title || seenTitles.has(title)) return false;
      seenTitles.add(title);
      return true;
    });

  if (!isLoading && latest.length === 0) return null;

  return (
    <div className="rounded-xl border border-black/10 bg-white overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-black/10">
        <Mail className="w-4 h-4 text-black/50" />
        <h3 className="text-xs font-bold tracking-[0.15em] uppercase text-black/60">Newsletters</h3>
        <Link to="/writing" className="ml-auto text-[11px] font-semibold text-black/60 hover:text-black hover:underline">
          All
        </Link>
      </div>

      <ul>
        {isLoading &&
          [0, 1, 2, 3].map((i) => (
            <li key={i} className="px-4 py-3 border-b border-black/5 last:border-0">
              <div className="h-3 w-2/3 bg-black/5 rounded animate-pulse mb-2" />
              <div className="h-2.5 w-1/3 bg-black/5 rounded animate-pulse" />
            </li>
          ))}

        {!isLoading &&
          latest.map(({ key, name, color, post }) => (
            <li key={key} className="border-b border-black/5 last:border-0">
              <a
                href={post.link}
                target="_blank"
                rel="noopener noreferrer"
                className="block px-4 py-3 hover:bg-black/[0.025] transition-colors group"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: color || "#12ccf7" }} />
                  <span className="text-[10px] font-black uppercase tracking-[0.12em] text-black/45 truncate">{name}</span>
                  <span className="ml-auto text-[10px] text-black/25 shrink-0">{shortDate(post.pubDate)}</span>
                </div>
                <p className="text-[13px] font-semibold leading-snug text-black/85 line-clamp-2 group-hover:text-black">
                  {post.title}
                </p>
              </a>
            </li>
          ))}
      </ul>

      <Link
        to="/writing"
        className="flex items-center justify-center gap-1 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-black/50 hover:text-black border-t border-black/5 hover:bg-black/[0.02] transition-colors"
      >
        All six newsletters <ArrowRight className="w-3 h-3" />
      </Link>
    </div>
  );
}