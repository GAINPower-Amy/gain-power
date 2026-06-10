import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { Star, ArrowRight, Quote } from "lucide-react";

const TYPE_LABELS = {
  found_a_job: { label: "Found a Job", color: "#12ccf7" },
  won_a_campaign: { label: "Won a Campaign", color: "#bffa30" },
  used_a_resource: { label: "Used a Resource", color: "#48f1d0" },
  used_a_training: { label: "Used a Training", color: "#eb00b0" },
  other: { label: "Success Story", color: "#ffaffc" },
};

export default function SpotlightsSection() {
  const { data: spotlights = [] } = useQuery({
    queryKey: ["member-spotlights-home"],
    queryFn: () => base44.entities.MemberSpotlight.filter({ status: "approved" }, "-created_date", 6),
  });

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (spotlights.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % spotlights.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [spotlights.length]);

  if (spotlights.length === 0) return null;

  const featured = spotlights[currentIndex];
  const rest = spotlights.filter((s, i) => i !== currentIndex).slice(0, 3);

  const typeInfo = (t) => TYPE_LABELS[t] || TYPE_LABELS.other;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20">
      <div className="flex items-end justify-between mb-8 border-b-2 border-black pb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Community Wins</p>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Member Spotlights</h2>
        </div>
        <Link
          to={createPageUrl("SubmitSpotlight")}
          className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors mb-1"
        >
          Share Your Story <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Featured big card */}
        <div className="md:col-span-2 relative bg-black text-white rounded-2xl overflow-hidden p-8 flex flex-col justify-between min-h-[300px]">
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-[100px] opacity-20 pointer-events-none" style={{ backgroundColor: typeInfo(featured.story_type).color }} />
          <div className="relative">
            <span className="inline-block text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full mb-4" style={{ backgroundColor: typeInfo(featured.story_type).color, color: "#000" }}>
              {typeInfo(featured.story_type).label}
            </span>
            <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight leading-tight mb-3">
              {featured.headline}
            </h3>
            {featured.quote && (
              <div className="flex gap-2 mb-4">
                <Quote className="w-4 h-4 shrink-0 mt-0.5 opacity-40" />
                <p className="text-white/60 text-sm italic leading-relaxed">"{featured.quote}"</p>
              </div>
            )}
            {featured.outcome && (
              <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5">
                <Star className="w-3 h-3" style={{ color: typeInfo(featured.story_type).color }} />
                <span className="text-xs font-semibold">{featured.outcome}</span>
              </div>
            )}
          </div>
          <div className="relative flex items-center gap-3 mt-6 pt-6 border-t border-white/10">
            {featured.submitter_headshot ? (
              <img src={featured.submitter_headshot} alt={featured.submitter_name} className="w-10 h-10 rounded-full object-cover" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold">
                {featured.submitter_name?.[0]}
              </div>
            )}
            <div>
              <p className="text-sm font-bold">{featured.submitter_name}</p>
              {featured.submitter_title && <p className="text-xs text-white/40">{featured.submitter_title}</p>}
              {featured.related_org && <p className="text-xs text-white/30">{featured.related_org}</p>}
            </div>
          </div>
        </div>

        {/* Sidebar cards */}
        <div className="flex flex-col gap-4">
          {rest.map((s) => (
            <div key={s.id} className="border border-black/8 rounded-xl p-5 hover:border-black/15 transition-colors flex-1">
              <span className="inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-3" style={{ backgroundColor: typeInfo(s.story_type).color + "25", color: typeInfo(s.story_type).color === "#bffa30" ? "#4a5a00" : typeInfo(s.story_type).color }}>
                {typeInfo(s.story_type).label}
              </span>
              <p className="text-sm font-bold leading-snug mb-2">{s.headline}</p>
              {s.outcome && <p className="text-xs text-black/40 mb-3">{s.outcome}</p>}
              <div className="flex items-center gap-2">
                {s.submitter_headshot ? (
                  <img src={s.submitter_headshot} alt={s.submitter_name} className="w-7 h-7 rounded-full object-cover" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-black/10 flex items-center justify-center text-xs font-bold">
                    {s.submitter_name?.[0]}
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold">{s.submitter_name}</p>
                  {s.submitter_title && <p className="text-[10px] text-black/30">{s.submitter_title}</p>}
                </div>
              </div>
            </div>
          ))}

          {/* CTA */}
          <Link to={createPageUrl("SubmitSpotlight")} className="flex items-center justify-center gap-2 border-2 border-dashed border-black/15 rounded-xl p-4 text-xs font-bold uppercase tracking-wider text-black/30 hover:border-[#eb00b0]/40 hover:text-[#eb00b0] transition-colors">
            <Star className="w-4 h-4" /> Share Your Story
          </Link>
        </div>
      </div>
    </section>
  );
}