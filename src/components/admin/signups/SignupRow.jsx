import React from "react";

const STATUS_STYLES = {
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  denied: "bg-red-50 text-red-700 border-red-200",
};

const fmtDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "—";

export default function SignupRow({ person }) {
  const { name, email, account, application, inquiries, source, sourceDetail, first, last } = person;

  return (
    <tr className="border-b border-black/5 last:border-0 hover:bg-black/[0.015]">
      <td className="px-4 py-3">
        <p className="font-semibold text-sm text-black">{name || email.split("@")[0]}</p>
        <p className="text-xs text-black/45">{email}</p>
      </td>
      <td className="px-4 py-3">
        <div className="flex flex-wrap gap-1.5">
          {account && (
            <span className="text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full border bg-blue-50 text-blue-700 border-blue-200">
              Account
            </span>
          )}
          {application && (
            <span
              className={`text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full border ${
                STATUS_STYLES[application.status] || "bg-black/5 text-black/60 border-black/10"
              }`}
            >
              Application: {application.status}
            </span>
          )}
          {inquiries > 0 && (
            <span className="text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full border bg-black/5 text-black/60 border-black/10">
              {inquiries} {inquiries === 1 ? "Inquiry" : "Inquiries"}
            </span>
          )}
        </div>
      </td>
      <td className="px-4 py-3 text-sm text-black/60">
        {source ? (
          <>
            <p className="font-medium text-black/70">{source}</p>
            {sourceDetail && <p className="text-xs text-black/40">{sourceDetail}</p>}
          </>
        ) : (
          "—"
        )}
      </td>
      <td className="px-4 py-3 text-sm text-black/50 whitespace-nowrap">{fmtDate(first)}</td>
      <td className="px-4 py-3 text-sm text-black/50 whitespace-nowrap">{fmtDate(last)}</td>
    </tr>
  );
}