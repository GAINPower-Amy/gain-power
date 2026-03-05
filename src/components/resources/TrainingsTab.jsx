import React, { useState } from "react";
import { ExternalLink, GraduationCap, Clock } from "lucide-react";

const CATEGORIES = [
  { value: "all", label: "All" },
  { value: "strategy", label: "Strategy" },
  { value: "tech", label: "Tech" },
  { value: "fundraising", label: "Fundraising" },
  { value: "field", label: "Field" },
  { value: "creative", label: "Creative" },
  { value: "general", label: "General" },
];

const FORMAT_COLORS = {
  video: "bg-red-50 text-red-700",
  course: "bg-blue-50 text-blue-700",
  webinar: "bg-purple-50 text-purple-700",
  workshop: "bg-orange-50 text-orange-700",
  certification: "bg-green-50 text-green-700",
  article: "bg-black/5 text-black/60",
};

const COST_COLORS = {
  free: "text-green-600",
  paid: "text-orange-600",
  scholarship_available: "text-blue-600",
};

export default function TrainingsTab({ trainings, isLoading, search }) {
  const [activeCategory, setActiveCategory] = useState("all");

  const filtered = trainings.filter((t) => {
    const matchCat = activeCategory === "all" || t.category === activeCategory;
    const matchSearch = !search || t.title?.toLowerCase().includes(search.toLowerCase()) || t.description?.toLowerCase().includes(search.toLowerCase());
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
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-black/5 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-black/30">
          <GraduationCap className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-semibold">No trainings listed yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((training) => (
            <div key={training.id} className="border border-black/8 rounded-xl p-5 bg-white flex items-start gap-4 hover:border-black/15 transition-colors">
              <div className="w-10 h-10 rounded-lg bg-[#144fd9]/10 flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5 text-[#144fd9]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div>
                    <h3 className="font-bold text-sm">{training.title}</h3>
                    {training.provider && <p className="text-[10px] text-black/40 mt-0.5">{training.provider}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {training.format && (
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${FORMAT_COLORS[training.format] || "bg-black/5 text-black/50"}`}>
                        {training.format}
                      </span>
                    )}
                    {training.cost_model && (
                      <span className={`text-[10px] font-bold uppercase ${COST_COLORS[training.cost_model] || "text-black/40"}`}>
                        {training.cost_model === "scholarship_available" ? "Scholarship" : training.cost_model}
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-xs text-black/50 mt-1.5 leading-relaxed">{training.description}</p>
                <div className="flex items-center gap-3 mt-2">
                  {training.duration && (
                    <span className="flex items-center gap-1 text-[10px] text-black/30">
                      <Clock className="w-3 h-3" />{training.duration}
                    </span>
                  )}
                  {training.url && (
                    <a href={training.url} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#144fd9] hover:underline">
                      View Training <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}