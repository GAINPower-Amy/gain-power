import React from "react";
import { Link } from "react-router-dom";
import { getMemberUrl } from "@/utils/profileUrls";

const displayName = (value) => {
  if (!value) return "";
  return value.includes("@") ? value.split("@")[0] : value;
};

/**
 * One person in the rail's connections card. Links to their profile when we have
 * one; otherwise it is a plain row.
 */
export default function RailPersonRow({ profile, name, headshot, subtitle }) {
  const fullName = profile?.full_name || displayName(name);
  const image = profile?.headshot || headshot;

  const body = (
    <>
      <div className="w-8 h-8 rounded-full overflow-hidden bg-black/5 shrink-0 flex items-center justify-center">
        {image ? (
          <img src={image} alt={fullName} className="w-full h-full object-cover" />
        ) : (
          <span className="text-[11px] font-bold text-black/40">{fullName?.[0]}</span>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold leading-snug text-black/85 truncate group-hover:text-black">
          {fullName}
        </p>
        {subtitle && <p className="text-[11px] text-black/40 truncate">{subtitle}</p>}
      </div>
    </>
  );

  if (!profile) {
    return <div className="flex items-center gap-2.5 px-4 py-2.5">{body}</div>;
  }

  return (
    <Link
      to={getMemberUrl(profile)}
      className="group flex items-center gap-2.5 px-4 py-2.5 hover:bg-black/[0.025] transition-colors"
    >
      {body}
    </Link>
  );
}