import React from "react";
import { Link } from "react-router-dom";
import { Users, Bookmark, Calendar, BookOpen, Briefcase, Building2, Eye, FileText, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import MemberCover from "@/components/members/MemberCover";
import LeftRailAd from "@/components/feed/LeftRailAd";
import RailEventsCard from "@/components/home/RailEventsCard";
import RailConnectionsCard from "@/components/home/RailConnectionsCard";

/**
 * Left rail for the logged-in home dashboard.
 * Profile card + lightweight analytics + quick navigation.
 */
export default function FeedLeftSidebar({ user, profile, singleScroll = false }) {
  const name = profile?.full_name || user?.full_name || "Member";
  const headline =
    profile?.current_title && profile?.current_employer
      ? `${profile.current_title} at ${profile.current_employer}`
      : profile?.headline || profile?.bio || "";
  const location = profile?.location || profile?.city_state || "";
  const headshot = profile?.headshot;
  const views = profile?.view_count ?? profile?.profile_views ?? 0;
  const email = profile?.user_email || user?.email;

  // Posts and Network are counted from records the member can already read, so the
  // card never shows a number with no source behind it. Views still has none —
  // see src/DASHBOARD_LEFT_RAIL_DECISION.md.
  const { data: posts = 0 } = useQuery({
    queryKey: ["rail-post-count", email],
    queryFn: () => base44.entities.MemberPost.count({ author_email: email, status: "published" }),
    enabled: !!email,
  });

  const { data: connections = 0 } = useQuery({
    queryKey: ["rail-connection-count", email],
    queryFn: () => base44.entities.Connection.count({
      status: "accepted",
      $or: [{ requester_email: email }, { recipient_email: email }],
    }),
    enabled: !!email,
  });

  const NAV = [
    { label: "My Network", icon: Users, to: "/MyConnections" },
    { label: "Jobs", icon: Briefcase, to: "/jobs" },
    { label: "Bookmarks", icon: Bookmark, to: "/CandidateProfile" },
    { label: "Events", icon: Calendar, to: "/events" },
    { label: "Resources", icon: BookOpen, to: "/resources" },
  ];

  return (
    <aside className={singleScroll ? "space-y-4" : "space-y-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto"}>
      {singleScroll ? (
        <section className="rounded-xl bg-white border border-black/10 p-4">
          <div className="flex items-center gap-3 mb-4">
            {headshot ? <img src={headshot} alt="" className="w-11 h-11 shrink-0 rounded-full object-cover"/> : <span className="grid place-items-center w-11 h-11 rounded-full bg-[#142441] text-white">{name?.[0]}</span>}
            <div className="min-w-0">
              <Link to="/CandidateProfile" className="block text-sm font-bold break-words hover:underline">{name}</Link>
              <Link to="/MemberProfileEdit" className="text-xs text-slate-600 underline underline-offset-2">Edit profile</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center text-xs font-bold">
            <Link to="/Jobs" className="bg-[#142441] text-white rounded-md py-3 hover:bg-black">Find jobs</Link>
            <Link to="/post-a-job" className="border border-slate-300 rounded-md py-3 hover:bg-slate-100">Post a job</Link>
          </div>
        </section>
      ) : (
      <div className="rounded-xl border border-black/10 bg-white overflow-hidden shadow-sm">
        {/* Cover — hard-capped slim banner; image can never exceed this box */}
        <div className="relative h-20 max-h-20 overflow-hidden bg-slate-900">
          <MemberCover src={profile?.cover_image} className="block max-h-20" />
          <div className="absolute inset-0 bg-black/40" />
        </div>
        {/* Identity — sits below the cover; headshot straddles only its bottom edge */}
        <div className="px-4 pb-4 pt-6 relative">
          <div className="flex justify-center -mt-12 mb-2 relative z-10">
            <div className="w-20 h-20 rounded-full ring-4 ring-white bg-black/5 overflow-hidden shadow-sm shrink-0">
              {headshot ? (
                <img src={headshot} alt={name} className="block w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full rounded-full bg-black/5 flex items-center justify-center text-lg font-bold text-black/40">
                  {name?.[0]}
                </div>
              )}
            </div>
          </div>
          <div className="text-center">
            <Link to="/CandidateProfile" className="font-bold text-sm hover:text-[#144fd9] block">{name}</Link>
            {headline && <p className="text-xs text-black/55 mt-1 leading-snug">{headline}</p>}
            {location && <p className="text-[11px] text-black/35 mt-0.5">{location}</p>}
          </div>
        </div>
        <div className="border-t border-black/5 px-4 py-3.5 grid grid-cols-3 gap-2 text-center">
          <Stat label="Views" value={views} icon={Eye} />
          <Stat label="Posts" value={posts} icon={FileText} />
          <Stat label="Network" value={connections} icon={Users} />
        </div>
        <Link to="/MemberProfileEdit" className="block border-t border-black/5 px-4 py-3 text-[11px] text-black/45 hover:bg-black/5 hover:text-black transition-colors">
          View &amp; edit profile
        </Link>
      </div>

       )}
      {/* Nav shortcuts */}
      <nav className="rounded-xl border border-black/10 bg-white overflow-hidden">
        <ul>
          {NAV.filter(item => !singleScroll || item.label !== "Jobs").map(({ label, icon: Icon, to }) => (
            <li key={to}>
              <Link to={to} className="flex items-center gap-3 px-4 py-2.5 text-sm text-black/70 hover:bg-black/5 hover:text-black transition-colors">
                <Icon className="w-4 h-4 text-black/40" />
                <span className="flex-1">{label}</span>
                <ChevronRight className="w-3.5 h-3.5 text-black/20" />
              </Link>
            </li>
          ))}
        </ul>
        <Link to="/OrgDashboard" className="flex items-center gap-3 px-4 py-2.5 text-sm text-black/70 hover:bg-black/5 hover:text-black transition-colors border-t border-black/5">
          <Building2 className="w-4 h-4 text-black/40" />
          <span className="flex-1">Your Organization</span>
          <ChevronRight className="w-3.5 h-3.5 text-black/20" />
        </Link>
      </nav>

      <RailEventsCard />
      <RailConnectionsCard email={email} />

      {/* Advertising space */}
      <LeftRailAd />
    </aside>
  );
}

function Stat({ label, value, icon: Icon }) {
  return (
    <div className="flex flex-col items-center">
      <Icon className="w-3.5 h-3.5 text-black/30 mb-0.5" />
      <span className="text-sm font-bold text-black">{Number(value || 0).toLocaleString()}</span>
      <span className="text-[10px] text-black/40 uppercase tracking-wide">{label}</span>
    </div>
  );
}