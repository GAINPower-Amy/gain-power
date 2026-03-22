import React from "react";
import { X } from "lucide-react";

const CATEGORIES = [
  { value: "strategy", label: "Strategy" },
  { value: "tech", label: "Tech" },
  { value: "fundraising", label: "Fundraising" },
  { value: "field", label: "Field" },
  { value: "creative", label: "Creative" },
  { value: "hiring", label: "Hiring" },
  { value: "research", label: "Research" },
  { value: "general", label: "General" },
];

const FORMATS = [
  { value: "video", label: "Video" },
  { value: "webinar", label: "Webinar" },
  { value: "course", label: "Course" },
  { value: "workshop", label: "Workshop" },
  { value: "certification", label: "Certification" },
  { value: "article", label: "Article" },
];

const COST_MODELS = [
  { value: "free", label: "Free" },
  { value: "paid", label: "Paid" },
  { value: "scholarship_available", label: "Scholarship Available" },
];

function FacetGroup({ label, options, selected, onToggle }) {
  return (
    <div className="mb-6">
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-black/30 mb-3">{label}</p>
      <div className="space-y-1.5">
        {options.map((opt) => {
          const active = selected.includes(opt.value);
          return (
            <button
              key={opt.value}
              onClick={() => onToggle(opt.value)}
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-all text-left ${
                active
                  ? "bg-black text-white"
                  : "text-black/60 hover:bg-black/5 hover:text-black"
              }`}
            >
              <span>{opt.label}</span>
              {active && <X className="w-3 h-3 opacity-60" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function TrainingFilterSidebar({ filters, onChange }) {
  const toggle = (key, value) => {
    const current = filters[key];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onChange({ ...filters, [key]: next });
  };

  const hasActive = filters.categories.length > 0 || filters.formats.length > 0 || filters.costs.length > 0;

  return (
    <aside className="w-full lg:w-52 shrink-0">
      <div className="sticky top-24">
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm font-bold uppercase tracking-wide">Filter</p>
          {hasActive && (
            <button
              onClick={() => onChange({ categories: [], formats: [], costs: [] })}
              className="text-[10px] text-black/40 hover:text-black font-semibold uppercase tracking-wider"
            >
              Clear all
            </button>
          )}
        </div>
        <FacetGroup
          label="Skill Category"
          options={CATEGORIES}
          selected={filters.categories}
          onToggle={(v) => toggle("categories", v)}
        />
        <FacetGroup
          label="Format"
          options={FORMATS}
          selected={filters.formats}
          onToggle={(v) => toggle("formats", v)}
        />
        <FacetGroup
          label="Access / Cost"
          options={COST_MODELS}
          selected={filters.costs}
          onToggle={(v) => toggle("costs", v)}
        />
      </div>
    </aside>
  );
}