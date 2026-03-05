import React, { useState } from "react";
import { ExternalLink, Wrench } from "lucide-react";

const CATEGORIES = [
  { value: "all", label: "All Tools" },
  { value: "CRM", label: "CRM" },
  { value: "fundraising", label: "Fundraising" },
  { value: "digital_ads", label: "Digital Ads" },
  { value: "email", label: "Email" },
  { value: "texting", label: "Texting" },
  { value: "field", label: "Field" },
  { value: "research", label: "Research" },
  { value: "compliance", label: "Compliance" },
  { value: "creative", label: "Creative" },
];

const COST_BADGES = {
  free: "bg-green-50 text-green-700",
  freemium: "bg-blue-50 text-blue-700",
  paid: "bg-orange-50 text-orange-700",
  custom: "bg-purple-50 text-purple-700",
};

export default function ToolsTab({ tools, isLoading, search }) {
  const [activeCategory, setActiveCategory] = useState("all");

  const filtered = tools.filter((t) => {
    const matchCat = activeCategory === "all" || t.category === activeCategory;
    const matchSearch = !search || t.name?.toLowerCase().includes(search.toLowerCase()) || t.description?.toLowerCase().includes(search.toLowerCase());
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
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-36 bg-black/5 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-black/30">
          <Wrench className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-semibold">No tools listed yet</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((tool) => (
            <div key={tool.id} className="border border-black/8 rounded-xl p-5 bg-white flex flex-col gap-3">
              <div className="flex items-start gap-3">
                {tool.logo ? (
                  <img src={tool.logo} alt={tool.name} className="w-10 h-10 rounded-lg object-contain border border-black/5" />
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-black/5 flex items-center justify-center shrink-0">
                    <Wrench className="w-5 h-5 text-black/30" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-sm">{tool.name}</h3>
                  {tool.cost_model && (
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${COST_BADGES[tool.cost_model] || "bg-black/5 text-black/50"}`}>
                      {tool.cost_model}
                    </span>
                  )}
                </div>
              </div>
              <p className="text-xs text-black/50 leading-relaxed flex-1">{tool.description}</p>
              {tool.url && (
                <a href={tool.url} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#144fd9] hover:underline">
                  Visit Tool <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}