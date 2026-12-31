import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Briefcase, Check, MapPin, Scale } from "lucide-react";
import OrgCardArtwork from "@/components/directory/OrgCardArtwork";
import { ORG_TYPE_LABELS, SECTOR_LABELS, getOrganizationSector } from "@/lib/organizationTaxonomy";

const labelFor = (value) =>
  value ? value.replace(/_/g, " ").replace(/^./, (letter) => letter.toUpperCase()) : "";

// Compact organization card used across the Democracy Directory landing page.
// Bright colour lives only in the artwork band; black, white and grey do the rest,
// with blue for the small label and cyan reserved for buttons.
export default function DirectoryOrgCard({
  org,
  hiring = false,
  selectedForCompare = false,
  compareListLength = 0,
  onToggleCompare,
}) {
  const sector = getOrganizationSector(org);
  const topLabel =
    (org.issue_focus?.[0] && labelFor(org.issue_focus[0])) ||
    SECTOR_LABELS[sector] ||
    ORG_TYPE_LABELS[org.org_type] ||
    "";

  return (
    <Link
      to={`/org/${org.slug || org.id}`}
      className="group flex flex-col h-full bg-white border border-black/10 rounded-[14px] overflow-hidden transition-colors hover:border-[#144FD9]"
    >
      <OrgCardArtwork org={org} className="h-24 shrink-0" />

      <div className="px-5 pb-5 flex flex-col flex-1 min-w-0">
        <div className="-mt-7 mb-3 w-14 h-14 rounded-xl border-2 border-white bg-white overflow-hidden shrink-0 flex items-center justify-center">
          {org.logo ? (
            <img src={org.logo} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="font-heading text-lg text-black/30">{org.org_name?.[0]}</span>
          )}
        </div>

        {topLabel && (
          <p className="text-[11px] font-semibold text-[#144FD9] leading-none">{topLabel}</p>
        )}

        <h3 className="font-heading text-xl font-bold text-black leading-snug mt-1.5 line-clamp-2">
          {org.org_name}
        </h3>

        {org.tagline && (
          <p className="text-sm text-black/60 leading-snug mt-1 line-clamp-2">{org.tagline}</p>
        )}

        {(org.primary_location || hiring || onToggleCompare) && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-3 text-xs text-black/55">
            {org.primary_location && (
              <span className="inline-flex items-center gap-1 min-w-0">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{org.primary_location}</span>
              </span>
            )}
            {hiring && (
              <span className="inline-flex items-center gap-1 font-semibold text-black/70">
                <Briefcase className="w-3.5 h-3.5" aria-hidden="true" /> We&rsquo;re Hiring
              </span>
            )}
            {onToggleCompare && (
              <button
                type="button"
                data-no-zoom
                aria-pressed={selectedForCompare}
                disabled={compareListLength >= 4 && !selectedForCompare}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onToggleCompare();
                }}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-semibold transition-colors disabled:opacity-40 ${
                  selectedForCompare
                    ? "border-[#144FD9] bg-[#144FD9] text-white"
                    : "border-black/20 text-black/70 hover:border-[#144FD9] hover:text-[#144FD9]"
                }`}
              >
                {selectedForCompare ? <Check className="w-3 h-3" aria-hidden="true" /> : <Scale className="w-3 h-3" aria-hidden="true" />}
                {selectedForCompare ? "Selected" : "Compare"}
              </button>
            )}
          </div>
        )}

        <span className="mt-auto pt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-black">
          View profile
          <ArrowRight
            className="w-4 h-4 transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}