import React from "react";
import { Building2, Check, Users } from "lucide-react";
import { CRM_SORTS } from "@/lib/crmTabs";

const VIEWS = [
  { key: "people", label: "People", icon: Users },
  { key: "orgs", label: "Organizations", icon: Building2 },
];

export default function CrmViewsSidebar({ activeTab, setActiveTab, sort, setSort, counts }) {
  return (
    <aside className="hidden lg:flex w-56 shrink-0 flex-col gap-6 overflow-y-auto border-r border-black/10 bg-white px-3 py-5">
      <div>
        <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-black/35">Views</p>
        <div className="space-y-0.5">
          {VIEWS.map((view) => {
            const Icon = view.icon;
            const active = activeTab === view.key;
            return (
              <button
                key={view.key}
                onClick={() => setActiveTab(view.key)}
                aria-current={active ? "page" : undefined}
                className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                  active ? "bg-[#12ccf7]/15 font-semibold text-black" : "text-black/60 hover:bg-black/5 hover:text-black"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="flex-1 text-left">{view.label}</span>
                <span className="text-[10px] font-bold text-black/40">{counts?.[view.key] ?? 0}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-black/35">Sort by</p>
        <div className="space-y-0.5">
          {CRM_SORTS.map((option) => {
            const active = sort === option.key;
            return (
              <button
                key={option.key}
                onClick={() => setSort(option.key)}
                aria-pressed={active}
                className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                  active ? "font-semibold text-black" : "text-black/60 hover:bg-black/5 hover:text-black"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${active ? "bg-[#12ccf7]" : "bg-black/20"}`} />
                <span className="flex-1 text-left">{option.label}</span>
                {active && <Check className="w-3.5 h-3.5 text-[#144fd9]" />}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-auto px-2 text-[10px] leading-relaxed text-black/35">
        Counts reflect the records loaded in this view.
      </p>
    </aside>
  );
}