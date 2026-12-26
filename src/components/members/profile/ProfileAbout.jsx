import React from "react";
import { Badge } from "@/components/ui/badge";
import TextWithMentions from "@/components/shared/TextWithMentions";
import ProfileSection from "./ProfileSection";

// Same labels, same order as the profile always used.
const VALUES_LABELS = {
  values_pro_democracy: "Pro-Democracy",
  values_reproductive_freedom: "Reproductive Freedom",
  values_union_friendly: "Union-Friendly",
  values_climate_action: "Climate Action",
  values_racial_justice: "Racial Justice",
  values_gender_equity: "Gender Equity",
};

/**
 * The narrative part of the profile: bio, how the member is involved in
 * democracy work, and the values they've opted into. Each block keeps its own
 * "only when populated" rule; the card itself disappears when all three are empty.
 */
export default function ProfileAbout({ profile }) {
  const values = Object.entries(VALUES_LABELS).filter(([key]) => profile?.[key]);
  const hasBio = !!profile.bio;
  const hasInvolvement = !!profile.democracy_involvement;

  if (!hasBio && !hasInvolvement && values.length === 0) return null;

  return (
    <ProfileSection id="about" title="About">
      {hasBio && (
        <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-slate-800">
          <TextWithMentions text={profile.bio} />
        </p>
      )}

      {hasInvolvement && (
        <div className={hasBio ? "mt-5 border-t border-slate-100 pt-5" : ""}>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            Involvement in democracy &amp; advocacy
          </h3>
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-slate-800">
            <TextWithMentions text={profile.democracy_involvement} />
          </p>
        </div>
      )}

      {values.length > 0 && (
        <div className={hasBio || hasInvolvement ? "mt-5 border-t border-slate-100 pt-5" : ""}>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Values</h3>
          <ul className="flex flex-wrap gap-1.5">
            {values.map(([key, label]) => (
              <li key={key}>
                <Badge className="rounded-full border border-[#12ccf7]/30 bg-[#12ccf7]/10 px-2.5 py-1 text-xs font-semibold text-slate-900">
                  {label}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      )}
    </ProfileSection>
  );
}