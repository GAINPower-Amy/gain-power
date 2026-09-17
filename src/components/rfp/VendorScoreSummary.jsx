import React from "react";
import { Trophy } from "lucide-react";

function Tile({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-black/10 bg-white p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-black/40">{label}</p>
      <p className="mt-2 text-3xl font-black tracking-tight text-black">{value}</p>
      {hint && <p className="mt-1 text-xs text-black/45">{hint}</p>}
    </div>
  );
}

export default function VendorScoreSummary({ summary }) {
  if (!summary) return null;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Tile label="Vendors scored" value={summary.vendorCount} />
      <Tile label="Proposals scored" value={summary.proposalCount} hint={`${summary.reviews} reviews in total`} />
      <Tile label="Average score" value={`${summary.average}%`} hint="Across all scored vendors" />
      <Tile
        label="Top performer"
        value={summary.top ? `${summary.top.average}%` : "—"}
        hint={summary.top ? summary.top.name : "No scores yet"}
      />
    </div>
  );
}

export function TopPerformerBadge({ name }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-[#12ccf7] px-3 py-1 text-xs font-bold uppercase tracking-wider text-black">
      <Trophy className="h-3.5 w-3.5" /> {name}
    </span>
  );
}