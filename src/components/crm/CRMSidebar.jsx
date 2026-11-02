import React from "react";
import { LayoutDashboard, Users, Building2, KanbanSquare, ClipboardList, MousePointerClick, Eye } from "lucide-react";

const NAV = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "pipeline", label: "Pipeline", icon: KanbanSquare },
  { key: "people", label: "People", icon: Users },
  { key: "orgs", label: "Organizations", icon: Building2 },
  { key: "applications", label: "Applications", icon: ClipboardList },
  { key: "job_views", label: "Job Views", icon: Eye },
  { key: "apply_clicks", label: "Apply Clicks", icon: MousePointerClick },
];

export default function CRMSidebar({ activeTab, setActiveTab, counts }) {
  return (
    <aside className="w-56 shrink-0 border-r border-black/10 bg-white hidden md:flex flex-col">
      <div className="p-4 border-b border-black/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#144fd9] flex items-center justify-center text-white font-black text-sm">G</div>
          <div>
            <div className="font-bold text-sm leading-none">GAIN CRM</div>
            <div className="text-[10px] text-black/40 mt-0.5">Unified workspace</div>
          </div>
        </div>
      </div>
      <nav className="p-2 flex-1">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors mb-0.5 ${
                active ? "bg-[#144fd9] text-white" : "text-black/70 hover:bg-black/5"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="flex-1 text-left">{item.label}</span>
              {counts?.[item.key] != null && (
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                    active ? "bg-white/20 text-white" : "bg-black/5 text-black/50"
                  }`}
                >
                  {counts[item.key]}
                </span>
              )}
            </button>
          );
        })}
      </nav>
      <div className="p-3 border-t border-black/10">
        <a href="/AdminDashboard" className="block text-[11px] text-black/40 hover:text-black/60">
          ← Back to Admin Center
        </a>
      </div>
    </aside>
  );
}