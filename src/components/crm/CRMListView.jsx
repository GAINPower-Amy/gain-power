import React, { useState } from "react";
import { Search, ArrowUpDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { CRM_SORTS } from "@/lib/crmTabs";

const STATUS_STYLES = {
  prospect: "bg-blue-50 text-blue-700 border-blue-200",
  active: "bg-green-50 text-green-700 border-green-200",
  at_risk: "bg-orange-50 text-orange-700 border-orange-200",
  churned: "bg-red-50 text-red-700 border-red-200",
};

export default function CRMListView({ records, onSelect, kind, sort = "name", onSortChange }) {
  const [q, setQ] = useState("");

  const rows = records
    .filter((r) => {
      if (kind && r.kind !== kind) return false;
      if (!q) return true;
      const s = q.toLowerCase();
      return (
        r.name?.toLowerCase().includes(s) ||
        r.email?.toLowerCase().includes(s) ||
        r.owner?.toLowerCase().includes(s)
      );
    })
    .sort((a, b) => {
      if (sort === "name") return (a.name || "").localeCompare(b.name || "");
      if (sort === "engagement") return (b.engagement || 0) - (a.engagement || 0);
      if (sort === "ltv") return (b.ltv || 0) - (a.ltv || 0);
      return 0;
    });

  return (
    <div className="bg-white border border-black/8 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-black/5 flex flex-col sm:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-black/40" />
          <Input
            className="pl-9"
            placeholder={`Search ${kind === "org" ? "organizations" : kind === "person" ? "members" : "records"}...`}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <span className="text-xs text-black/40 whitespace-nowrap">{rows.length} records</span>
        {/* Sort lives in the views sidebar on wide screens; this keeps it reachable below lg. */}
        <div className="flex items-center gap-2 lg:hidden">
          <ArrowUpDown className="w-4 h-4 text-black/40" />
          <select
            value={sort}
            onChange={(e) => onSortChange?.(e.target.value)}
            aria-label="Sort records"
            className="border border-input rounded-md px-3 py-2 text-sm bg-white"
          >
            {CRM_SORTS.map((option) => (
              <option key={option.key} value={option.key}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-black/[0.03] text-xs uppercase font-semibold text-black/50">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">CRM Status</th>
              <th className="px-4 py-3">Owner</th>
              <th className="px-4 py-3">Engagement</th>
              <th className="px-4 py-3">LTV</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {rows.map((r) => (
              <tr key={r.kind + r.id} className="hover:bg-black/[0.02]">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {r.avatar ? (
                      <img src={r.avatar} className="w-8 h-8 rounded-full object-cover" alt="" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-black/10 flex items-center justify-center text-xs font-bold text-black/40">
                        {r.name?.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{r.name}</div>
                      {r.email && <div className="text-[11px] text-black/40 truncate">{r.email}</div>}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs capitalize text-black/50">{r.kind === "org" ? "Organization" : "Member"}</span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`text-[10px] font-bold px-2 py-1 rounded-full border ${
                      STATUS_STYLES[r.crm_status || "active"]
                    }`}
                  >
                    {(r.crm_status || "active").replace("_", " ").toUpperCase()}
                  </span>
                </td>
                <td className="px-4 py-3 text-black/60 text-xs">{r.owner || "Unassigned"}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-1.5 bg-black/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500"
                        style={{ width: `${Math.min(100, r.engagement || 0)}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold">{r.engagement || 0}</span>
                  </div>
                </td>
                <td className="px-4 py-3 font-medium">${(r.ltv || 0).toLocaleString()}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={() => onSelect(r)}
                      className="text-xs font-semibold text-[#144fd9] hover:underline"
                    >
                      Open
                    </button>
                    {r.link && (
                      <Link to={r.link} className="text-xs font-semibold text-black/50 hover:underline ml-2">
                        Page
                      </Link>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-black/40">
                  No records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}