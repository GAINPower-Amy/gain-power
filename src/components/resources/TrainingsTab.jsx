import React, { useState } from "react";
import { ExternalLink, GraduationCap, Clock, SlidersHorizontal } from "lucide-react";
import TrainingFilterSidebar from "./TrainingFilterSidebar";
import PollWidget from "./PollWidget";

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

const DEFAULT_FILTERS = { categories: [], formats: [], costs: [] };

export default function TrainingsTab({ trainings, isLoading, search }) {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const filtered = trainings.filter((t) => {
    if (filters.categories.length > 0 && !filters.categories.includes(t.category)) return false;
    if (filters.formats.length > 0 && !filters.formats.includes(t.format)) return false;
    if (filters.costs.length > 0 && !filters.costs.includes(t.cost_model)) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!t.title?.toLowerCase().includes(q) && !t.description?.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const activeCount = filters.categories.length + filters.formats.length + filters.costs.length;

  return (
    <div>
      {/* Mobile filter toggle */}
      <div className="flex items-center justify-between mb-4 lg:hidden">
        <p className="text-xs text-black/40">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</p>
        <button
          onClick={() => setShowMobileFilters(!showMobileFilters)}
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider border border-black/10 rounded-full px-4 py-1.5 hover:bg-black/5 transition-colors"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filters {activeCount > 0 && <span className="bg-black text-white rounded-full px-1.5">{activeCount}</span>}
        </button>
      </div>

      {showMobileFilters && (
        <div className="lg:hidden border border-black/10 rounded-xl p-5 mb-5">
          <TrainingFilterSidebar filters={filters} onChange={setFilters} />
        </div>
      )}

      <div className="flex gap-8">
        {/* Desktop sidebar */}
        <div className="hidden lg:block">
          <TrainingFilterSidebar filters={filters} onChange={setFilters} />
        </div>

        {/* Results */}
        <div className="flex-1 min-w-0">
          <p className="text-xs text-black/30 mb-4">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</p>

          {isLoading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-24 bg-black/5 rounded-xl animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-black/30">
              <GraduationCap className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-semibold">No trainings match your filters</p>
              <button onClick={() => setFilters(DEFAULT_FILTERS)} className="mt-3 text-xs text-[#144fd9] hover:underline">
                Clear filters
              </button>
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
                      {training.category && (
                        <span className="text-[10px] text-black/30 capitalize">{training.category}</span>
                      )}
                      {training.url && (
                        <a href={training.url} target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#144fd9] hover:underline">
                          View Training <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    <PollWidget contentType="training" contentId={training.id} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}