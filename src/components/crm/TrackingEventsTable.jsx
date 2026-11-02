import React from "react";
import { Link } from "react-router-dom";
import { MousePointerClick } from "lucide-react";

const when = (value) => {
  if (!value) return "—";
  const date = new Date(/Z$|[+-]\d{2}:\d{2}$/.test(value) ? value : value + "Z");
  return Number.isFinite(date.getTime()) ? date.toLocaleString() : "—";
};

export default function TrackingEventsTable({
  rows = [],
  title,
  subtitle,
  emptyTitle,
  emptyText,
  timeLabel = "When",
  icon: Icon = MousePointerClick,
}) {
  if (!rows.length)
    return (
      <div className="bg-white border border-black/8 rounded-xl p-8 text-center">
        <Icon className="w-10 h-10 mx-auto text-black/30 mb-3" />
        <h3 className="font-bold mb-1">{emptyTitle}</h3>
        <p className="text-sm text-black/50">{emptyText}</p>
      </div>
    );

  return (
    <div className="bg-white border border-black/8 rounded-xl overflow-hidden h-full flex flex-col">
      <div className="px-5 py-3 border-b border-black/8">
        <h3 className="font-bold text-sm">{title}</h3>
        <p className="text-xs text-black/45">{subtitle}</p>
      </div>
      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 sticky top-0">
            <tr className="text-left text-[11px] uppercase tracking-wider text-black/45">
              <th className="px-4 py-2 font-bold">Who</th>
              <th className="px-4 py-2 font-bold">Email</th>
              <th className="px-4 py-2 font-bold">Job</th>
              <th className="px-4 py-2 font-bold">Organization</th>
              <th className="px-4 py-2 font-bold">{timeLabel}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-black/5">
                <td className="px-4 py-2 font-semibold">{row.name}</td>
                <td className="px-4 py-2 text-black/60">{row.email || "—"}</td>
                <td className="px-4 py-2">
                  {row.job_id ? (
                    <Link to={`/job/${row.job_id}`} className="text-[#144fd9] hover:underline">{row.job}</Link>
                  ) : (
                    row.job || "—"
                  )}
                </td>
                <td className="px-4 py-2 text-black/60">{row.organization || "—"}</td>
                <td className="px-4 py-2 text-black/50 whitespace-nowrap">{when(row.updated)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}