import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { CRM_TABS } from "@/lib/crmTabs";

function NavButton({ tab, active, count, onSelect }) {
  const Icon = tab.icon;
  return (
    <button
      onClick={() => onSelect(tab.key)}
      aria-current={active ? "page" : undefined}
      className={`relative w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
        active ? "bg-white/[0.08] text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
      }`}
    >
      {active && <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-[#12ccf7]" />}
      <Icon className={`w-4 h-4 shrink-0 ${active ? "text-[#12ccf7]" : ""}`} />
      <span className="flex-1 text-left">{tab.label}</span>
      {count != null && (
        <span
          className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
            active ? "bg-[#12ccf7] text-black" : "bg-white/10 text-white/50"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

export default function CrmNavSidebar({ activeTab, setActiveTab, counts }) {
  const pinned = CRM_TABS.filter((tab) => tab.pinned);
  const rest = CRM_TABS.filter((tab) => !tab.pinned);
  const render = (tabs) =>
    tabs.map((tab) => (
      <NavButton
        key={tab.key}
        tab={tab}
        active={activeTab === tab.key}
        count={counts?.[tab.key]}
        onSelect={setActiveTab}
      />
    ));

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col bg-[#0b0c0f] text-white border-r border-white/10">
      <div className="px-4 py-5 border-b border-white/10">
        <Link to="/AdminDashboard" className="flex items-center gap-2.5">
          <span className="grid place-items-center w-8 h-8 rounded-lg bg-[#12ccf7] text-black font-display text-sm">G</span>
          <span className="min-w-0">
            <span className="block font-display text-sm uppercase tracking-wide leading-none">GAIN CRM</span>
            <span className="block text-[10px] text-white/40 mt-1">Unified workspace</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-[10px] uppercase tracking-[0.16em] text-white/30">Directory</p>
        <div className="space-y-0.5">{render(pinned)}</div>
        <p className="px-3 pt-6 pb-2 text-[10px] uppercase tracking-[0.16em] text-white/30">Workspace</p>
        <div className="space-y-0.5">{render(rest)}</div>
      </nav>

      <div className="p-3 border-t border-white/10">
        <Link
          to="/AdminDashboard"
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-[11px] text-white/40 hover:bg-white/5 hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Center
        </Link>
      </div>
    </aside>
  );
}