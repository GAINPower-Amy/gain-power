import React from "react";
import { getOrganizationSector } from "@/lib/organizationTaxonomy";

// One colour pair per sector, so a colour always means the same thing. The
// brighter colour is the field; the lighter one is the shapes drawn on top of it.
const SECTOR_ART = {
  political: { base: "#144FD9", tint: "#B9CCF8" },
  nonprofit: { base: "#00BF63", tint: "#BFF5D9" },
  business: { base: "#A754F5", tint: "#E6CDFD" },
  media: { base: "#EB00B0", tint: "#FFAFFC" },
  government: { base: "#12CCF7", tint: "#C4F3FD" },
};

const PATTERNS = ["circles", "peaks", "columns"];

// Stable hash, so an organization always gets the same pattern.
const hashOf = (value = "") => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  return hash;
};

export function getOrgArtwork(org = {}) {
  const sector = getOrganizationSector(org) || "business";
  const pair = SECTOR_ART[sector] || SECTOR_ART.business;
  const pattern = PATTERNS[hashOf(org.id || org.slug || org.org_name || "") % PATTERNS.length];
  return { ...pair, pattern };
}

const shapes = (pattern, tint) => {
  if (pattern === "peaks") {
    return (
      <g fill={tint} opacity="0.55">
        <polygon points="-30,200 90,30 210,200" />
        <polygon points="110,200 240,10 370,200" />
        <polygon points="270,200 380,70 480,200" />
      </g>
    );
  }
  if (pattern === "columns") {
    return (
      <g fill={tint} opacity="0.55">
        <rect x="20" y="40" width="74" height="180" rx="37" />
        <rect x="124" y="96" width="74" height="124" rx="37" />
        <rect x="228" y="18" width="74" height="202" rx="37" />
        <rect x="332" y="72" width="74" height="148" rx="37" />
      </g>
    );
  }
  return (
    <g fill={tint} opacity="0.55">
      <circle cx="30" cy="160" r="95" />
      <circle cx="150" cy="55" r="72" />
      <circle cx="262" cy="150" r="100" />
      <circle cx="352" cy="48" r="58" />
    </g>
  );
};

// The artwork band at the top of a directory card, and the larger one at the top
// of the profile panel. Both come from the same function, so the card's artwork
// and the panel's are the same picture — that match is what makes the card look
// like it becomes the profile.
export default function OrgCardArtwork({ org, className = "", children }) {
  const art = getOrgArtwork(org);

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ backgroundColor: art.base }}
      aria-hidden="true"
    >
      {org?.cover_image ? (
        <img src={org.cover_image} alt="" className="absolute inset-0 w-full h-full object-cover" />
      ) : (
        <svg
          viewBox="0 0 400 200"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full"
        >
          {shapes(art.pattern, art.tint)}
        </svg>
      )}
      {children}
    </div>
  );
}