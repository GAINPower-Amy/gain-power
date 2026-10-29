import React from "react";
import { localZoneAbbreviation } from "@/lib/timeZone";

/**
 * Small label naming the time zone a clock time is shown in.
 * Times across the site render in the visitor's own zone, so the label is
 * derived from the same date rather than hardcoded.
 */
export default function TimeZoneLabel({ date, className = "" }) {
  const abbr = localZoneAbbreviation(date);
  if (!abbr) return null;

  return (
    <span
      className={`text-[10px] font-semibold uppercase tracking-wider text-black/40 ${className}`}
      title={`Times are shown in your local time zone (${abbr})`}
    >
      {abbr}
    </span>
  );
}