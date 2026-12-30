import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import MemberCover from "@/components/members/MemberCover";
import ConnectionButton from "@/components/members/ConnectionButton";
import ShareButton from "@/components/shared/ShareButton";
import VerifiedBadge from "@/components/members/VerifiedBadge";

// Shared button shape so every action in the hero reads at the same weight.
const ACTION =
  "rounded-full font-semibold border-2 border-[#144fd9] text-[#144fd9] bg-white hover:bg-[#144fd9]/10 h-10 px-5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#144fd9] focus-visible:ring-offset-2";
const ACTION_PRIMARY =
  "rounded-full font-semibold h-10 px-5 text-sm bg-[#144fd9] hover:bg-[#144fd9]/90 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#144fd9] focus-visible:ring-offset-2";

/**
 * Cover, portrait, identity and the profile's actions.
 *
 * Every visibility rule here is the same one the page used before:
 * - the status pill keeps its work > hiring > networking precedence;
 * - the email shows for the owner, or for an accepted connection who opted in;
 * - the phone shows for the owner, or for an accepted connection who opted in;
 * - the connection total and the "open to" count keep their own conditions.
 * The portrait and cover are passed through untouched.
 */
export default function ProfileHero({
  profile,
  isOwnProfile,
  isConnection,
  connectionCount,
  user,
  myProfile,
  isFollowing,
  onFollow,
  onMessage,
}) {
  const categories = Array.isArray(profile.open_to_categories) ? profile.open_to_categories : [];
  const isWork = profile.open_to_work || categories.includes("employment");
  const isHiring = profile.open_to_hiring;
  const isNetworking = categories.includes("networking") || profile.here_to?.includes("networking");

  let pill = null;
  if (isWork) pill = { label: "Open to Work", tone: "bg-[#22b370] text-white" };
  else if (isHiring) pill = { label: "Hiring", tone: "bg-[#12ccf7] text-black" };
  else if (isNetworking) pill = { label: "Networking", tone: "bg-[#12ccf7] text-white" };

  const meta = [];
  if (profile.location) {
    meta.push({
      key: "location",
      node: (
        <>
          {profile.location}
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-slate-500">Contact info</span>
        </>
      ),
    });
  }
  if ((isOwnProfile || (isConnection && profile.show_email_to_connections)) && profile.user_email) {
    meta.push({ key: "email", node: profile.user_email });
  }
  if (profile.phone_number && (isOwnProfile || (isConnection && profile.show_phone_to_connections))) {
    meta.push({ key: "phone", node: profile.phone_number });
  }
  meta.push({
    key: "connections",
    node: `${connectionCount > 500 ? "500+" : connectionCount} connections`,
  });
  const openToCount = profile.open_to_categories?.length || profile.here_to?.length || 0;
  if (openToCount > 0) meta.push({ key: "open", node: `Open to ${openToCount}` });

  return (
    <header className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="relative h-28 bg-black sm:h-44">
        <MemberCover src={profile.cover_image} alt="" />
      </div>

      <div className="px-5 pb-6 sm:px-8">
        <div className="-mt-14 flex flex-col gap-4 sm:-mt-16 sm:flex-row sm:items-end sm:gap-6">
          <div className="relative shrink-0">
            <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-slate-300 sm:h-40 sm:w-40">
              {profile.headshot ? (
                <img
                  src={profile.headshot}
                  alt={profile.full_name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-4xl font-bold text-white">{profile.full_name?.[0]}</span>
              )}
            </div>
            {pill && (
              <span
                className={cn(
                  "absolute -bottom-1 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-white px-3 py-0.5 text-[11px] font-bold uppercase tracking-wide shadow-sm",
                  pill.tone
                )}
              >
                {pill.label}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1 sm:pb-1">
            <h1 className="flex flex-wrap items-baseline gap-2 text-2xl font-bold leading-tight text-slate-900 sm:text-3xl">
              {profile.full_name}
              {profile.is_verified && <VerifiedBadge className="self-center" />}
              {profile.pronouns && (
                <span className="text-base font-normal text-slate-600 sm:text-lg">({profile.pronouns})</span>
              )}
            </h1>

            {profile.current_title && (
              <p className="mt-1 text-base text-slate-800 sm:text-lg">
                {profile.current_title}
                {profile.current_employer ? ` at ${profile.current_employer}` : ""}
              </p>
            )}

            <ul className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
              {meta.map((item) => (
                <li key={item.key} className="flex items-center gap-2">
                  {item.node}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 sm:mt-5">
          {isOwnProfile ? (
            <Link to={createPageUrl("MemberProfileEdit")} className="rounded-full">
              <Button variant="outline" className={ACTION}>
                Edit profile
              </Button>
            </Link>
          ) : (
            <>
              <ConnectionButton
                currentUser={user}
                currentUserProfile={myProfile}
                targetProfile={profile}
                className={ACTION}
                variant="outline"
              />
              <Button variant="outline" className={ACTION} onClick={onMessage}>
                Message
              </Button>
              <Button
                variant={isFollowing ? "outline" : "default"}
                className={isFollowing ? ACTION : ACTION_PRIMARY}
                onClick={onFollow}
              >
                {isFollowing ? "Following" : "Follow"}
              </Button>
            </>
          )}
          <ShareButton
            className={ACTION}
            variant="outline"
            title={profile.full_name}
            url={`${window.location.origin}/functions/socialShare?type=member&id=${profile.id}`}
          />
        </div>
      </div>
    </header>
  );
}