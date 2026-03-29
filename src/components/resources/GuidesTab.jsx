import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { BookOpen, Clock, ArrowRight } from "lucide-react";
import PollWidget from "./PollWidget";
import SaveButton from "../shared/SaveButton";

const CATEGORIES = [
  { value: "all", label: "All Guides" },
  { value: "hiring", label: "Hiring" },
  { value: "strategy", label: "Strategy" },
  { value: "tech", label: "Tech & Software" },
  { value: "creative", label: "Creative & Media" },
  { value: "fundraising", label: "Fundraising" },
  { value: "field", label: "Field & Organizing" },
  { value: "research", label: "Research & Polling" },
  { value: "consulting", label: "Consulting" },
];

const CATEGORY_COLORS = {
  hiring: "bg-[#12ccf7]/10 text-[#0a8fb0]",
  strategy: "bg-[#bffa30]/10 text-[#6a8a00]",
  tech: "bg-[#144fd9]/10 text-[#144fd9]",
  creative: "bg-[#eb00b0]/10 text-[#eb00b0]",
  fundraising: "bg-[#48f1d0]/10 text-[#1a9a88]",
  field: "bg-orange-50 text-orange-700",
  research: "bg-purple-50 text-purple-700",
  consulting: "bg-[#ffaffc]/20 text-[#8a008a]",
};

export default function GuidesTab({ guides, isLoading, search }) {
  const [activeCategory, setActiveCategory] = useState("all");

  const filtered = guides.filter((g) => {
    const matchCat = activeCategory === "all" || g.category === activeCategory;
    const matchSearch =
      !search ||
      g.title?.toLowerCase().includes(search.toLowerCase()) ||
      g.summary?.toLowerCase().includes(search.toLowerCase()) ||
      g.tags?.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    return matchCat && matchSearch;
  });

  const featured = guides.filter((g) => g.featured).slice(0, 3);

  return (
    <div>
      {featured.length > 0 && !search && activeCategory === "all" && (
        <div className="mb-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-4">Featured</p>
          <div className="grid md:grid-cols-3 gap-4">
            {featured.map((g) => <GuideCard key={g.id} guide={g} featured />)}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setActiveCategory(cat.value)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
              activeCategory === cat.value ? "bg-black text-white" : "bg-black/5 text-black/50 hover:bg-black/10"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-48 bg-black/5 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-black/30">
          <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-semibold">No guides found</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((g) => <GuideCard key={g.id} guide={g} />)}
        </div>
      )}
    </div>
  );
}

function GuideCard({ guide, featured }) {
  const colorClass = CATEGORY_COLORS[guide.category] || "bg-black/5 text-black/60";
  return (
    <Link
      to={createPageUrl("GuideDetail") + `?id=${guide.id}`}
      className={`group flex flex-col rounded-xl border overflow-hidden transition-all duration-200 hover:shadow-md ${
        featured ? "border-black/10 bg-white hover:border-[#12ccf7]/40" : "border-black/8 bg-white hover:border-black/20"
      }`}
    >
      {/* Image */}
      <div className="relative h-40 bg-black/5 overflow-hidden shrink-0">
        {guide.featured_image ? (
          <img
            src={guide.featured_image}
            alt={guide.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-black/10 to-black/5 flex items-center justify-center">
            <BookOpen className="w-8 h-8 text-black/20" />
          </div>
        )}
        {guide.category && (
          <span className={`absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${colorClass}`}>
            {guide.category}
          </span>
        )}
        <div className="absolute top-3 right-3 z-10" onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}>
          <SaveButton
            contentType="guide"
            contentId={guide.id}
            title={guide.title}
            image={guide.featured_image}
            link={createPageUrl("GuideDetail") + `?id=${guide.id}`}
            meta={guide.read_time_minutes ? `${guide.read_time_minutes} min read` : "Guide"}
            className="bg-white/80 backdrop-blur-md shadow-sm"
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5">
        <h3 className="font-bold text-base leading-snug group-hover:text-[#144fd9] transition-colors line-clamp-2">{guide.title}</h3>
        <p className="text-sm text-black/50 mt-2 line-clamp-2 flex-1 leading-relaxed">{guide.summary}</p>
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-black/5">
          <div className="flex items-center gap-1 text-[10px] text-black/30">
            {guide.read_time_minutes && <><Clock className="w-3 h-3" />{guide.read_time_minutes} min read</>}
          </div>
          <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#144fd9] group-hover:gap-2 transition-all">
            Read <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
      <div className="px-5 pb-5" onClick={(e) => e.preventDefault()}>
        <PollWidget contentType="guide" contentId={guide.id} />
      </div>
    </Link>
  );
}