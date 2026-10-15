import React from "react";

// Same cover imagery used by the public member profile view, so the edit
// preview visually matches what visitors will see.
const COVER_IMG =
  "https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?auto=format&fit=crop&w=1200&q=70";

/**
 * Read-only profile header that mirrors MemberProfileView's intro card.
 * Rendered at the top of the edit page so members see exactly where their
 * edits land as they type. No actions — this is a live preview, not the
 * real profile.
 */
export default function ProfilePreviewHeader({ profile = {} }) {
  const cats = Array.isArray(profile.open_to_categories) ? profile.open_to_categories : [];
  const isWork =
    profile.open_to_work || cats.includes("employment") || profile.here_to?.includes("job_opportunities");
  const isHiring = profile.open_to_hiring || profile.here_to?.includes("hiring_talent");
  const isNetworking = cats.includes("networking") || profile.here_to?.includes("networking");

  let badge = null;
  if (isWork) badge = { label: "Open to Work", color: "#00bf63" };
  else if (isHiring) badge = { label: "Hiring", color: "#eb00b0" };
  else if (isNetworking) badge = { label: "Networking", color: "#12ccf7" };

  const skillsPreview = [
    ...(profile.political_skills || []),
    ...(profile.expertise_tags || []),
  ].slice(0, 8);

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden relative mb-6 shadow-sm">
      {/* Cover */}
      <div className="h-28 sm:h-36 bg-black relative">
        <img src={profile.cover_image || COVER_IMG} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute top-3 right-3 bg-black/70 text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full">
          Editing · Live Preview
        </div>
      </div>

      <div className="px-5 sm:px-6 pb-6 relative">
        <div className="flex flex-col sm:flex-row gap-5 items-start">
          {/* Headshot */}
          <div className="relative shrink-0 -mt-12 sm:-mt-16 z-10 mb-1">
            <div className="w-24 h-24 sm:w-36 sm:h-36 rounded-full border-[5px] border-white bg-slate-300 overflow-hidden flex items-center justify-center">
              {profile.headshot ? (
                <img
                  src={profile.headshot}
                  alt={profile.full_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-4xl font-bold text-white">
                  {profile.full_name?.[0] || "?"}
                </span>
              )}
            </div>
            {badge && (
              <div
                className="absolute -bottom-2 left-1/2 -translate-x-1/2 z-20 text-white text-[10px] sm:text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-md border-2 border-white whitespace-nowrap"
                style={{ background: badge.color }}
              >
                {badge.label}
              </div>
            )}
          </div>

          {/* Identity + live fields */}
          <div className="flex-1 pt-1 sm:pt-3 min-w-0">
            <div className="flex items-center flex-wrap gap-2 mb-0.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 truncate">
                {profile.full_name || "Your name"}
              </h1>
              {profile.pronouns && (
                <span className="text-base sm:text-xl text-slate-700">({profile.pronouns})</span>
              )}
            </div>

            {(profile.current_title || profile.current_employer) && (
              <p className="text-slate-800 text-base sm:text-lg mb-0.5">
                {profile.current_title}
                {profile.current_title && profile.current_employer ? " at " : ""}
                {profile.current_employer && (
                  <span className="font-medium">{profile.current_employer}</span>
                )}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-700 mt-1">
              {profile.location && <span>{profile.location}</span>}
              {profile.industry && <span className="text-slate-500">· {profile.industry}</span>}
              {cats.length > 0 && (
                <span className="text-slate-500">· Open to {cats.length}</span>
              )}
            </div>

            {profile.bio && (
              <p className="text-sm text-slate-600 mt-3 max-w-2xl line-clamp-3">
                {profile.bio}
              </p>
            )}

            {skillsPreview.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {skillsPreview.map((s, i) => (
                  <span
                    key={i}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200"
                  >
                    {s}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}