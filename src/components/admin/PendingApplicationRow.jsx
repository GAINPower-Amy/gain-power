import React from "react";
import { AlertTriangle } from "lucide-react";

// Applicants are told to expect a decision within 2-3 business days.
const SLA_DAYS = 3;

const daysWaiting = (created) => {
  if (!created) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(created).getTime()) / 86400000));
};

export default function PendingApplicationRow({ application }) {
  const days = daysWaiting(application.created_date);
  const overdue = days >= SLA_DAYS;

  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-slate-100 last:border-b-0 ${overdue ? "bg-amber-50/70" : ""}`}>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-semibold text-slate-900 truncate">{application.full_name || "Unnamed applicant"}</p>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide bg-amber-100 text-amber-800">Pending</span>
          {application.tier === "Fast-track" && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide bg-blue-100 text-blue-700">Fast-track</span>
          )}
          {application.geo_flagged && (
            <span
              className="text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide bg-slate-800 text-white"
              title={application.geo_country ? `Applied from ${application.geo_country}` : "Applied from outside the standard regions"}
            >
              Outside regions
            </span>
          )}
        </div>
        <p className="text-xs text-slate-500 truncate mt-0.5">{application.email}</p>
      </div>

      <div className="text-right shrink-0">
        <p className={`text-sm font-bold flex items-center justify-end gap-1.5 ${overdue ? "text-amber-700" : "text-slate-700"}`}>
          {overdue && <AlertTriangle className="w-3.5 h-3.5" />}
          {days === 0 ? "Waiting since today" : `${days} day${days === 1 ? "" : "s"} waiting`}
        </p>
        <p className="text-xs text-slate-400">
          {new Date(application.created_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
        </p>
      </div>
    </div>
  );
}