import React, { useState } from "react";
import { orgLogoSources } from "@/lib/orgLogo";

// Renders an organization's logo. If the stored image fails to load it steps to
// the organization's site icon, and shows the name's initial only when nothing
// loads at all.
export default function OrgLogo({
  org,
  className = "",
  imgClassName = "w-full h-full object-cover",
  initialClassName = "text-2xl font-black text-slate-400 uppercase",
}) {
  const sources = orgLogoSources(org);
  const [index, setIndex] = useState(0);
  const src = sources[index];

  return (
    <div className={`${className} ${src ? "bg-white" : "bg-slate-100"}`}>
      {src ? (
        <img
          src={src}
          alt={org?.org_name || ""}
          referrerPolicy="no-referrer"
          className={imgClassName}
          onError={() => setIndex((current) => current + 1)}
        />
      ) : (
        <span className={initialClassName}>{org?.org_name?.[0]}</span>
      )}
    </div>
  );
}