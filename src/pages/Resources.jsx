import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Search, BookOpen, Clock, ArrowRight, Tag } from "lucide-react";

const CATEGORIES = [
  { value: "all", label: "All Guides" },
  { value: "hiring", label: "Hiring Consultants" },
  { value: "strategy", label: "Campaign Strategy" },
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

export default function Resources() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const { data: guides = [], isLoading } = useQuery({
    queryKey: ["guides"],
    queryFn: () => base44.entities.Guide.filter({ status: "published" }, "-published_at", 50),
  });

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
    <div className="bg-white min-h-screen">
      {/* Hero */}
      <section className="bg-black text-white relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="absolute top-0 right-0 w-[500px] h-[400px] rounded-full bg-[#12ccf7] blur-[180px] opacity-10 pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-14">
          <div className="inline-flex items-center gap-2 bg-[#12ccf7]/15 text-[#12ccf7] text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-6">
            <BookOpen className="w-3 h-3" />
            Campaign Resources
          </div>
          <h1 className="font-black text-4xl sm:text-5xl md:text-6xl uppercase tracking-tight leading-tight">
            Learn How to<br />
            <span className="text-[#12ccf7]">Build & Win.</span>
          </h1>
          <p className="mt-4 text-white/50 text-base max-w-lg leading-relaxed">
            Practical guides to help campaigns make smarter decisions — from hiring your first consultant to choosing the right tech stack.
          </p>
          {/* Search */}
          <div className="mt-8 relative max-w-xl">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search guides..."
              className="w-full pl-12 pr-6 py-3.5 bg-white/5 border border-white/10 rounded-full text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#12ccf7]/50"
            />
          </div>
        </div>
      </section>

      {/* Featured guides */}
      {featured.length > 0 && !search && activeCategory === "all" && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-14">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-4">Featured</p>
          <div className="grid md:grid-cols-3 gap-4">
            {featured.map((g) => (
              <GuideCard key={g.id} guide={g} featured />
            ))}
          </div>
        </section>
      )}

      {/* Category filter + grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-12 pb-24">
        {/* Category pills */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setActiveCategory(cat.value)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                activeCategory === cat.value
                  ? "bg-black text-white"
                  : "bg-black/5 text-black/50 hover:bg-black/10"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-black/5 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24 text-black/30">
            <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="font-semibold">No guides found</p>
            <p className="text-sm mt-1">Try a different search or category</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((g) => (
              <GuideCard key={g.id} guide={g} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function GuideCard({ guide, featured }) {
  const colorClass = CATEGORY_COLORS[guide.category] || "bg-black/5 text-black/60";

  return (
    <Link
      to={createPageUrl("GuideDetail") + `?id=${guide.id}`}
      className={`group flex flex-col p-6 rounded-xl border transition-all duration-200 hover:shadow-md ${
        featured
          ? "border-black/10 bg-white hover:border-[#12ccf7]/40"
          : "border-black/8 bg-white hover:border-black/20"
      }`}
    >
      {guide.category && (
        <span className={`self-start text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full mb-3 ${colorClass}`}>
          {guide.category}
        </span>
      )}
      <h3 className="font-bold text-base leading-snug group-hover:text-[#144fd9] transition-colors line-clamp-2">
        {guide.title}
      </h3>
      <p className="text-sm text-black/50 mt-2 line-clamp-3 flex-1 leading-relaxed">
        {guide.summary}
      </p>
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-black/5">
        <div className="flex items-center gap-1 text-[10px] text-black/30">
          {guide.read_time_minutes && (
            <>
              <Clock className="w-3 h-3" />
              {guide.read_time_minutes} min read
            </>
          )}
        </div>
        <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#144fd9] group-hover:gap-2 transition-all">
          Read <ArrowRight className="w-3 h-3" />
        </span>
      </div>
    </Link>
  );
}