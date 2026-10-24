import React from "react";
import { Clock, CheckCircle2, XCircle, FileText } from "lucide-react";

const CARDS = [
  { key: "pending", label: "Pending review", icon: Clock, tone: "text-amber-700 bg-amber-50 border-amber-200" },
  { key: "approved", label: "Approved", icon: CheckCircle2, tone: "text-green-700 bg-green-50 border-green-200" },
  { key: "denied", label: "Denied", icon: XCircle, tone: "text-red-700 bg-red-50 border-red-200" },
  { key: "total", label: "Total", icon: FileText, tone: "text-slate-700 bg-slate-50 border-slate-200" },
];

export default function ApplicationStatusSummary({ counts, loading }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {CARDS.map(({ key, label, icon: Icon, tone }) => (
        <div key={key} className={`rounded-2xl border p-5 ${tone}`}>
          <div className="flex items-center gap-2">
            <Icon className="w-4 h-4" />
            <p className="text-xs font-bold uppercase tracking-wide">{label}</p>
          </div>
          <p className="text-3xl font-black mt-2 tabular-nums">
            {loading ? "—" : counts?.[key] ?? 0}
          </p>
        </div>
      ))}
    </div>
  );
}