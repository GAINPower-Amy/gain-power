import React from "react";
import { Link } from "react-router-dom";
import { Building2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import ProfileSection from "./ProfileSection";

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#144fd9] focus-visible:ring-offset-2 rounded-lg";

function formatMonth(value) {
  if (!value) return null;
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {
    month: "short",
    year: "numeric",
  });
}

function ExperienceRow({ rel, org }) {
  const start = formatMonth(rel.start_date);
  const end = rel.is_current ? "Present" : formatMonth(rel.end_date);
  const relationshipLabel = rel.relationship_type
    ?.replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
  const orgHref = `/org/${org?.slug || rel.org_id}`;

  return (
    <li className="flex gap-4 py-4">
      <Link to={orgHref} className={`h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 ${FOCUS}`}>
        {org?.logo ? (
          <img src={org.logo} alt={org.org_name} className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center">
            <Building2 aria-hidden="true" className="h-5 w-5 text-slate-400" />
          </span>
        )}
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-bold text-slate-900">{rel.title}</h3>
          {rel.is_verified && (
            <Badge className="border-0 bg-[#144fd9]/10 text-[10px] text-[#144fd9]">Verified</Badge>
          )}
        </div>
        <Link
          to={orgHref}
          className={`text-sm font-medium text-slate-700 hover:text-[#144fd9] hover:underline ${FOCUS}`}
        >
          {rel.org_name || org?.org_name}
        </Link>
        <p className="mt-1 text-xs capitalize text-slate-500">
          {relationshipLabel}
          {start || end ? ` · ${start || ""}${start && end ? " – " : ""}${end || ""}` : ""}
        </p>
        {rel.description && (
          <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {rel.description}
          </p>
        )}
      </div>
    </li>
  );
}

/**
 * Current roles first, then past ones, matching the resume/LinkedIn convention
 * the profile already used. Renders nothing when the member has no public roles.
 */
export default function ProfileExperience({ relationships = [], orgMap }) {
  if (!relationships.length) return null;

  const current = relationships.filter((rel) => rel.is_current);
  const past = relationships.filter((rel) => !rel.is_current);

  return (
    <ProfileSection id="experience" title="Experience">
      {current.length > 0 && (
        <div>
          <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">
            Current employer{current.length !== 1 ? "s" : ""}
          </h3>
          <ul className="divide-y divide-slate-100">
            {current.map((rel) => (
              <ExperienceRow key={rel.id} rel={rel} org={orgMap.get(rel.org_id)} />
            ))}
          </ul>
        </div>
      )}

      {past.length > 0 && (
        <div className={current.length > 0 ? "mt-5" : ""}>
          {current.length > 0 && (
            <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">
              Past employers
            </h3>
          )}
          <ul className="divide-y divide-slate-100">
            {past.map((rel) => (
              <ExperienceRow key={rel.id} rel={rel} org={orgMap.get(rel.org_id)} />
            ))}
          </ul>
        </div>
      )}
    </ProfileSection>
  );
}