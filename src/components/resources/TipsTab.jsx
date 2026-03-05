import React, { useState } from "react";
import { Lightbulb } from "lucide-react";

const CATEGORY_COLORS = {
  hiring: "bg-[#12ccf7]/10 text-[#0a8fb0]",
  strategy: "bg-[#bffa30]/10 text-[#6a8a00]",
  tech: "bg-[#144fd9]/10 text-[#144fd9]",
  creative: "bg-[#eb00b0]/10 text-[#eb00b0]",
  fundraising: "bg-[#48f1d0]/10 text-[#1a9a88]",
  field: "bg-orange-50 text-orange-700",
  research: "bg-purple-50 text-purple-700",
  general: "bg-black/5 text-black/60",
};

const CATEGORIES = [
  { value: "all", label: "All" },
  { value: "strategy", label: "Strategy" },
  { value: "hiring", label: "Hiring" },
  { value: "tech", label: "Tech" },
  { value: "fundraising", label: "Fundraising" },
  { value: "field", label: "Field" },
  { value: "general", label: "General" },
];

export default function TipsTab({ tips, isLoading, search }) {
  const [activeCategory, setActiveCategory] = useState("all");

  const filtered = tips.filter((t) => {
    const matchCat = activeCategory === "all" || t.category === activeCategory;
    const matchSearch = !search || t.title?.toLowerCase().includes(search.toLowerCase()) || t.body?.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div>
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
        <div className="grid md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-black/5 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-black/30">
          <Lightbulb className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-semibold">No tips yet</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((tip) => (
            <div key={tip.id} className="border border-black/8 rounded-xl p-5 bg-white hover:border-black/15 transition-colors">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#12ccf7]/10 flex items-center justify-center shrink-0 mt-0.5">
                  <Lightbulb className="w-4 h-4 text-[#12ccf7]" />
                </div>
                <div>
                  {tip.category && (
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mb-2 inline-block ${CATEGORY_COLORS[tip.category] || "bg-black/5 text-black/50"}`}>
                      {tip.category}
                    </span>
                  )}
                  <h3 className="font-bold text-sm leading-snug mb-1">{tip.title}</h3>
                  <p className="text-sm text-black/50 leading-relaxed">{tip.body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}