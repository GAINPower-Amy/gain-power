import React from "react";

const COLUMNS = [
  { key: "prospect", label: "Prospect", dot: "bg-blue-400", bar: "bg-blue-100" },
  { key: "active", label: "Active", dot: "bg-green-400", bar: "bg-green-100" },
  { key: "at_risk", label: "At Risk", dot: "bg-orange-400", bar: "bg-orange-100" },
  { key: "churned", label: "Churned", dot: "bg-red-400", bar: "bg-red-100" },
];

export default function PipelineBoard({ records, onSelect }) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4 h-full">
      {COLUMNS.map((col) => {
        const items = records.filter((r) => (r.crm_status || "active") === col.key);
        const totalLtv = items.reduce((s, r) => s + (r.ltv || 0), 0);
        return (
          <div key={col.key} className="w-72 shrink-0 bg-black/[0.03] rounded-xl flex flex-col max-h-full">
            <div className="px-3 py-3 flex items-center justify-between border-b border-black/5">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${col.dot}`} />
                <span className="font-bold text-sm">{col.label}</span>
                <span className="text-xs text-black/40">{items.length}</span>
              </div>
              <span className="text-[10px] text-black/40">${totalLtv.toLocaleString()}</span>
            </div>
            <div className="p-2 space-y-2 overflow-y-auto flex-1">
              {items.map((r) => (
                <button
                  key={r.kind + r.id}
                  onClick={() => onSelect(r)}
                  className="w-full text-left bg-white rounded-lg border border-black/5 p-3 hover:shadow-md hover:border-[#144fd9]/30 transition-all"
                >
                  <div className="flex items-center gap-2 mb-2">
                    {r.avatar ? (
                      <img src={r.avatar} className="w-7 h-7 rounded-full object-cover" alt="" />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-black/10 flex items-center justify-center text-xs font-bold text-black/40">
                        {r.name?.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-sm truncate">{r.name}</div>
                      <div className="text-[10px] text-black/40 truncate">
                        {r.kind === "org" ? "Organization" : "Member"}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-black/40 truncate flex-1">
                      {r.owner || "Unassigned"}
                    </span>
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      <span className="text-[10px] font-bold text-black/50">{r.engagement || 0}</span>
                    </div>
                  </div>
                </button>
              ))}
              {items.length === 0 && (
                <div className="text-center text-[11px] text-black/30 py-6">No records</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}