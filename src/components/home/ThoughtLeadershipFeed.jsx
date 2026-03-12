import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";
import { ArrowRight, Clock, User } from "lucide-react";

export default function ThoughtLeadershipFeed() {
  const { data: articles = [] } = useQuery({
    queryKey: ["featured-thought-leadership"],
    queryFn: () => base44.entities.ThoughtLeadership.filter(
      { status: "published" },
      "-published_at",
      4
    ),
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
          to={createPageUrl("Resources")}
          className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors mb-1"
        >
          View All <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {articles.map((article) => (
          <article
            key={article.id}
            className="group border border-black/10 rounded-xl overflow-hidden hover:border-black/30 transition-all hover:shadow-lg"
          >
            {article.featured_image && (
              <div className="relative h-40 overflow-hidden bg-black/5">
                <img
                  src={article.featured_image}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            )}
            <div className="p-6">
              <div className="flex items-center gap-2 mb-3">
                {article.category && (
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#12ccf7]">
                    {article.category.replace(/_/g, " ")}
                  </span>
                )}
              </div>
              <h3 className="text-lg font-black mb-2 group-hover:text-[#12ccf7] transition-colors">
                {article.title}
              </h3>
              <p className="text-sm text-black/60 mb-4 line-clamp-2">{article.summary}</p>

              <div className="flex items-center justify-between pt-4 border-t border-black/5">
                <div className="flex items-center gap-3">
                  {article.author_headshot && (
                    <img
                      src={article.author_headshot}
                      alt={article.author_name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  )}
                  <div className="text-xs">
                    <p className="font-semibold">{article.author_name}</p>
                    {article.author_title && (
                      <p className="text-black/50">{article.author_title}</p>
                    )}
                  </div>
                </div>
                {article.read_time_minutes && (
                  <div className="flex items-center gap-1 text-xs text-black/50">
                    <Clock className="w-3 h-3" />
                    {article.read_time_minutes}m
                  </div>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}