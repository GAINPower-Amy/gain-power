import React from "react";
import { Facebook, Globe, Instagram, Linkedin, Twitter } from "lucide-react";
import { safeUrl } from "@/lib/safeUrl";
import ProfileSection from "./ProfileSection";

const WEBSITE_TYPE_LABELS = {
  personal: "Personal Website",
  portfolio: "Portfolio",
  blog: "Blog",
  company: "Company / Organization Website",
  donation_fundraising: "Donation / Fundraising Website",
  link_hub: "Link Hub / Link-in-Bio",
  campaign: "Campaign Website",
  newsletter: "Newsletter",
  other: "Other Website",
};

const LINK =
  "flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm text-slate-600 hover:bg-[#144fd9]/5 hover:text-[#144fd9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#144fd9] focus-visible:ring-offset-2";

/**
 * The rail: the member's public links and the badges they've earned.
 * Link rules are unchanged — each social link renders only when it is a safe
 * http(s) URL, and the website list keeps its legacy single-URL fallback.
 * Each card hides itself when it has nothing to show.
 */
export default function ProfileSidebar({ profile, badges = [] }) {
  const socials = [
    { key: "linkedin", url: profile.linkedin_url, label: "LinkedIn", icon: Linkedin },
    { key: "twitter", url: profile.twitter_url, label: "X / Twitter", icon: Twitter },
    { key: "facebook", url: profile.facebook_url, label: "Facebook", icon: Facebook },
    { key: "instagram", url: profile.instagram_url, label: "Instagram", icon: Instagram },
    { key: "bluesky", url: profile.bluesky_url, label: "Bluesky", icon: Globe },
  ].filter((social) => safeUrl(social.url));

  const websites = profile.website_links?.length
    ? profile.website_links
    : profile.website_url
      ? [{ type: "personal", url: profile.website_url }]
      : [];

  const hasLinks = socials.length > 0 || websites.length > 0;

  return (
    <>
      {hasLinks && (
        <ProfileSection id="links" title="Links">
          <ul className="space-y-0.5">
            {socials.map(({ key, url, label, icon: Icon }) => (
              <li key={key}>
                <a href={safeUrl(url)} target="_blank" rel="noopener noreferrer" className={LINK}>
                  <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
                  {label}
                </a>
              </li>
            ))}
            {websites.map((link, index) => (
              <li key={`${link.url}-${index}`}>
                <a
                  href={safeUrl(link.url) || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={LINK}
                >
                  <Globe aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
                  {link.label || WEBSITE_TYPE_LABELS[link.type] || "Website"}
                </a>
              </li>
            ))}
          </ul>
        </ProfileSection>
      )}

      {badges.length > 0 && (
        <ProfileSection id="badges" title="Badges">
          <ul className="space-y-3">
            {badges.map((badge) => (
              <li key={badge.id} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-100 bg-slate-50 text-lg"
                >
                  {badge.badge_icon}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-slate-900">{badge.badge_name}</h3>
                  <p className="truncate text-xs text-slate-500">{badge.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </ProfileSection>
      )}
    </>
  );
}