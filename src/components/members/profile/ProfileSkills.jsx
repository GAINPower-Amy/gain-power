import React from "react";
import { Badge } from "@/components/ui/badge";
import { Sparkles } from "lucide-react";
import ProfileSection from "./ProfileSection";

/**
 * Expertise and interest tags, which the profile already showed in two labelled
 * groups. Skills that can be endorsed are listed separately by the endorsements
 * component, so they aren't repeated here.
 */
export default function ProfileSkills({ profile }) {
  const expertise = profile.expertise_tags || [];
  const interests = profile.interest_tags || [];
  if (!expertise.length && !interests.length) return null;

  return (
    <ProfileSection id="expertise" title="Expertise & interests" icon={Sparkles}>
      <div className="space-y-5">
        {expertise.length > 0 && (
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[#144fd9]">
              Areas of expertise
            </h3>
            <ul className="flex flex-wrap gap-1.5">
              {expertise.map((tag) => (
                <li key={tag}>
                  <Badge className="rounded-full border border-[#144fd9]/20 bg-[#144fd9]/10 px-2.5 py-1 text-xs font-semibold text-[#144fd9]">
                    {tag}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        )}

        {interests.length > 0 && (
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-600">
              Areas of interest &amp; advocacy
            </h3>
            <ul className="flex flex-wrap gap-1.5">
              {interests.map((tag) => (
                <li key={tag}>
                  <Badge className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800">
                    {tag}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </ProfileSection>
  );
}