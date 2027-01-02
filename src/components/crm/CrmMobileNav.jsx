import React from "react";
import { CRM_TABS } from "@/lib/crmTabs";

export default function CrmMobileNav({ activeTab, setActiveTab }) {
  return (
    <div className="md:hidden bg-[#0b0c0f] border-b border-black/40">
      <div className="flex gap-1 overflow-x-auto px-2 py-2">
        {CRM_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs transition-colors ${
                active ? "bg-[#12ccf7] text-black font-semibold" : "text-white/60"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}