import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookmarkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

const CATEGORIES = {
  organizing: "Organizing",
  tech: "Tech & Data",
  leadership: "Leadership",
  fundraising: "Fundraising",
  field: "Field",
  strategy: "Strategy",
  communications: "Communications",
  general: "General",
};

export default function ThoughtLeadershipFeed() {
  const { data: articles = [] } = useQuery({
    queryKey: ["featured-thought-leadership"],
    queryFn: () =>
      base44.entities.ThoughtLeadership.filter({ status: "published", featured: true }, "-published_at", 4),
  });

  if (articles.length === 0) return null;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20">
      <div className="flex items-end justify-between mb-8 border-b-2 border-black pb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Expert Insights</p>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Thought Leadership</h2>
        </div>
        <Link
          to={createPageUrl("ThoughtLeadership")}
          className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors mb-1"
        >
          View All <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {articles.map((article) => (
          <Link
            key={article.id}
            to={createPageUrl("ThoughtLeadershipDetail") + `?id=${article.id}`}
            className="group border border-black/10 rounded-lg overflow-hidden hover:border-[#12ccf7]/40 transition-all hover:shadow-lg"
          >
            {article.featured_image && (
              <div className="h-48 overflow-hidden bg-black/5">
                <img
                  src={article.featured_image}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            )}
            <div className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider px-2 py-1 bg-[#12ccf7]/15 text-[#12ccf7] rounded-full">
                  {CATEGORIES[article.category] || article.category}
                </span>
                {article.read_time_minutes && (
                  <span className="text-xs text-black/50">{article.read_time_minutes} min read</span>
                )}
              </div>
              <h3 className="text-lg font-bold text-black line-clamp-2 group-hover:text-[#12ccf7] transition-colors mb-2">
                {article.title}
              </h3>
              <p className="text-sm text-black/60 line-clamp-2 mb-4">{article.excerpt}</p>

              <div className="flex items-center gap-3 pt-4 border-t border-black/5">
                {article.author_headshot && (
                  <img
                    src={article.author_headshot}
                    alt={article.author_name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-black truncate">{article.author_name}</p>
                  {article.author_title && (
                    <p className="text-xs text-black/50 truncate">{article.author_title}</p>
                  )}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}