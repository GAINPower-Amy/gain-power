import React from "react";

const rankStyle = (rank) => {
  if (rank === 1) return "bg-[#12ccf7] text-black";
  if (rank === 2) return "bg-black/10 text-black";
  if (rank === 3) return "bg-black/[0.07] text-black/70";
  return "bg-black/5 text-black/50";
};

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

export default function VendorScoreTable({ rows }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-black/10 bg-white">
      <table className="w-full min-w-[720px] text-sm">
        <thead>
          <tr className="bg-black/[0.03] text-left text-xs font-bold uppercase tracking-wider text-black/45">
            <th className="px-4 py-3">Rank</th>
            <th className="px-4 py-3">Vendor</th>
            <th className="px-4 py-3">Average score</th>
            <th className="px-4 py-3 text-right">Proposals</th>
            <th className="px-4 py-3 text-right">Reviews</th>
            <th className="px-4 py-3 text-right">Last scored</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.key} className="border-t border-black/5 hover:bg-black/[0.02]">
              <td className="px-4 py-3">
                <span className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${rankStyle(index + 1)}`}>
                  {index + 1}
                </span>
              </td>
              <td className="px-4 py-3">
                <p className="font-semibold text-black">{row.name}</p>
                {row.email && <p className="text-xs text-black/45">{row.email}</p>}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="w-14 font-bold text-black">{row.average}%</span>
                  <div className="h-2 w-full max-w-[180px] overflow-hidden rounded-full bg-black/10">
                    <div
                      className="h-2 rounded-full bg-[#12ccf7]"
                      style={{ width: `${Math.min(Math.max(row.average, 0), 100)}%` }}
                    />
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 text-right text-black/70">{row.proposalCount}</td>
              <td className="px-4 py-3 text-right text-black/70">{row.reviews}</td>
              <td className="px-4 py-3 text-right text-black/50">{formatDate(row.latest)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}