import React from "react";
import { Calendar, Mail, Target } from "lucide-react";
import { safeUrl } from "@/lib/safeUrl";
import ProfileSection from "./ProfileSection";

const OPEN_TO_META = {
  employment: { label: "Open to employment", color: "#22b370" },
  freelance: { label: "Open to freelance work", color: "#12ccf7" },
  collaboration: { label: "Open to collaboration", color: "#144fd9" },
  speaking: { label: "Open to speaking engagements", color: "#000000" },
  training_workshops: { label: "Open to training / workshops", color: "#48f1d0" },
  career_advice: { label: "Open to sharing career advice", color: "#000000" },
  media_commentary: { label: "Available for media commentary / interviews", color: "#22b370" },
};

/**
 * What the member is open to, plus the two contact affordances tied to it.
 * Rules kept exactly as before:
 * - nothing renders without at least one recognised open-to option;
 * - "career advice" is hidden from other members until a calendar link exists;
 * - the booking button appears only when that link exists;
 * - the public invite address appears only when the member set one, and only
 *   inside this card.
 */
export default function ProfileAvailability({ profile, isOwnProfile }) {
  const categories = Array.isArray(profile.open_to_categories) ? profile.open_to_categories : [];
  if (!categories.length) return null;

  const advisingLive = !!profile.calendar_link;
  const rows = categories
    .map((category) => ({ category, meta: OPEN_TO_META[category] }))
    .filter(
      (row) =>
        row.meta && !(row.category === "career_advice" && !advisingLive && !isOwnProfile)
    );
  if (!rows.length) return null;

  const showsTraining = rows.some((row) => row.category === "training_workshops");
  const showsAdvising = rows.some((row) => row.category === "career_advice");

  return (
    <ProfileSection id="availability" title="Availability" icon={Target}>
      <ul className="flex flex-wrap gap-2">
        {rows.map(({ category, meta }) => (
          <li key={category}>
            <span
              className="inline-flex items-center rounded-full border px-3 py-1.5 text-sm font-semibold"
              style={{ borderColor: meta.color, color: meta.color, background: `${meta.color}14` }}
            >
              {meta.label}
            </span>
          </li>
        ))}
      </ul>

      {showsTraining && profile.open_to_training_description && (
        <p className="mt-4 text-sm text-slate-700">
          <span className="font-semibold">Trains &amp; speaks on:</span>{" "}
          {profile.open_to_training_description}
        </p>
      )}

      {showsAdvising && (
        <div className="mt-4">
          {advisingLive ? (
            <a
              href={safeUrl(profile.calendar_link)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#144fd9] px-5 py-2 text-sm font-semibold text-white hover:bg-[#144fd9]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#144fd9] focus-visible:ring-offset-2"
            >
              <Calendar aria-hidden="true" className="h-4 w-4" /> Book an advising session
            </a>
          ) : (
            <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs text-amber-700">
              Add a personal calendar link to make advising live
            </span>
          )}
        </div>
      )}

      {profile.public_contact_email && (
        <div className="mt-4">
          <a
            href={`mailto:${encodeURIComponent(profile.public_contact_email)}?subject=${encodeURIComponent("GAIN Power invite")}`}
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#144fd9] bg-white px-5 py-2 text-sm font-semibold text-[#144fd9] hover:bg-[#144fd9]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#144fd9] focus-visible:ring-offset-2"
          >
            <Mail aria-hidden="true" className="h-4 w-4" /> Email me to invite
          </a>
          <p className="mt-2 text-xs text-slate-500">For training, panels, and media interviews.</p>
        </div>
      )}
    </ProfileSection>
  );
}