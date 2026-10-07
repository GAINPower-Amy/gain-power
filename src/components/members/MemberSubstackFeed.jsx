import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { ExternalLink, Rss } from "lucide-react";
import { format } from "date-fns";

export default function MemberSubstackFeed({ substackUrl, memberName }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["member-substack-feed", substackUrl],
    queryFn: async () => {
      const res = await base44.functions.invoke("fetchSubstackFeed", {
        url: substackUrl,
        limit: 3,
      });
      return res.data;
    },
    enabled: !!substackUrl,
    staleTime: 1000 * 60 * 30,
  });

  const feed = data?.feeds?.[0];
  const posts = feed?.items || [];

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Rss className="w-5 h-5 text-[#ff6719]" />
          <h2 className="text-xl font-bold">Latest from {memberName}&apos;s Newsletter</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-slate-50 rounded-lg h-40 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !feed || posts.length === 0) return null;

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Rss className="w-5 h-5 text-[#ff6719]" />
          <h2 className="text-xl font-bold">Latest from {memberName}&apos;s Newsletter</h2>
        </div>
        {feed.homeUrl && (
          <a
            href={feed.homeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold uppercase tracking-wider text-[#ff6719] hover:underline flex items-center gap-1"
          >
            View all <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {posts.map((item, i) => {
          const date = item.pubDate
            ? (() => {
                try {
                  return format(new Date(item.pubDate), "MMM d, yyyy");
                } catch {
                  return "";
                }
              })()
            : "";
          return (
            <a
              key={i}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col bg-slate-50 border border-slate-100 rounded-lg overflow-hidden hover:border-[#ff6719]/30 hover:shadow-md transition-all duration-200"
            >
              {item.image && (
                <div className="aspect-[16/9] overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              )}
              <div className="flex flex-col flex-1 p-4">
                {date && <span className="text-[10px] text-black/30 mb-1">{date}</span>}
                <h3 className="font-bold text-sm leading-snug line-clamp-2 group-hover:underline text-black">
                  {item.title}
                </h3>
                {item.excerpt && (
                  <p className="mt-2 text-xs text-black/50 leading-relaxed line-clamp-3">{item.excerpt}</p>
                )}
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}