import React, { useMemo, useState } from "react";
import { Search, X } from "lucide-react";

const FAMILY_LABELS = {
  capability: "Capabilities",
  provider_type: "Provider type",
  delivery_type: "Delivery type",
  professional_role: "Professional role",
  client_experience: "Client experience",
  political_market: "Political market",
  geography: "Geographic experience",
  constituency_expertise: "Constituency expertise",
  issue_expertise: "Issue expertise",
  language_capability: "Language & cultural capability",
  creative_format: "Creative format",
  technology_function: "Technology function",
  technology_integration: "Technology integration",
  engagement_model: "Engagement model",
};

export default function MarketplaceTagPicker({
  tags = [],
  selected = [],
  onChange,
  label = "Controlled tags",
  helpText,
  maxVisible = 80,
}) {
  const [query, setQuery] = useState("");
  const selectedSet = useMemo(() => new Set(selected || []), [selected]);
  const tagMap = useMemo(() => new Map(tags.map(tag => [tag.slug, tag])), [tags]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tags.slice(0, maxVisible);
    return tags.filter(tag =>
      tag.name?.toLowerCase().includes(q) ||
      tag.description?.toLowerCase().includes(q) ||
      tag.aliases?.some?.(alias => alias.toLowerCase().includes(q))
    ).slice(0, maxVisible);
  }, [tags, query, maxVisible]);

  const toggle = slug => {
    onChange(selectedSet.has(slug)
      ? selected.filter(item => item !== slug)
      : [...selected, slug]);
  };

  return (
    <div className="border border-black/10 rounded-xl bg-white p-4">
      <label className="text-sm font-semibold block">{label}</label>
      {helpText && <p className="text-xs text-black/45 mt-1">{helpText}</p>}

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {selected.map(slug => {
            const tag = tagMap.get(slug);
            return (
              <button type="button" key={slug} onClick={() => toggle(slug)}
                className="inline-flex items-center gap-1 rounded-full bg-[#eaf0ff] text-[#144fd9] px-3 py-1 text-xs font-medium">
                {tag?.name || slug}<X className="w-3 h-3" />
              </button>
            );
          })}
        </div>
      )}

      <div className="relative mt-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
        <input value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Search the controlled vocabulary…"
          className="w-full border border-black/10 rounded-lg py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#144fd9]/20" />
      </div>

      <div className="mt-3 max-h-64 overflow-y-auto border border-black/[0.07] rounded-lg divide-y divide-black/[0.05]">
        {visible.length === 0 ? (
          <p className="p-3 text-xs text-black/40">No controlled tags match.</p>
        ) : visible.map(tag => (
          <label key={tag.slug} className="flex items-start gap-3 p-2.5 hover:bg-black/[0.025] cursor-pointer">
            <input type="checkbox" className="mt-0.5" checked={selectedSet.has(tag.slug)} onChange={() => toggle(tag.slug)} />
            <span>
              <span className="block text-sm font-medium">{tag.name}</span>
              <span className="block text-[11px] text-black/40">{FAMILY_LABELS[tag.tag_family] || tag.tag_family}</span>
            </span>
          </label>
        ))}
      </div>
      {!query && tags.length > maxVisible && <p className="text-[11px] text-black/35 mt-2">Showing the first {maxVisible}. Search to find any of the {tags.length} available terms.</p>}
    </div>
  );
}
