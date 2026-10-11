import React from "react";
import { Link } from "react-router-dom";
import { Users, Bookmark, Calendar, BookOpen, Briefcase, Building2, Eye, FileText, ChevronRight } from "lucide-react";

/**
 * Left rail for the logged-in home dashboard.
 * Profile card + lightweight analytics + quick navigation.
 */
export default function FeedLeftSidebar({ user, profile }) {
  const name = profile?.full_name || user?.full_name || "Member";
  const headline =
    profile?.current_title && profile?.current_employer
      ? `${profile.current_title} at ${profile.current_employer}`
      : profile?.headline || profile?.bio || "";
  const location = profile?.location || profile?.city_state || "";
  const headshot = profile?.headshot;
  const views = profile?.view_count ?? profile?.profile_views ?? 0;
  const posts = profile?.post_count ?? profile?.member_post_count ?? 0;
  const connections = profile?.connection_count ?? profile?.connections_count ?? 0;

  const NAV = [
    { label: "My Network", icon: Users, to: "/MyConnections" },
    { label: "Jobs", icon: Briefcase, to: "/jobs" },
    { label: "Bookmarks", icon: Bookmark, to: "/CandidateProfile" },
    { label: "Events", icon: Calendar, to: "/events" },
    { label: "Resources", icon: BookOpen, to: "/resources" },
  ];

  return (
    <aside className="space-y-4">
      {/* Profile card */}
      <div className="rounded-2xl border-2 border-black bg-white overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <div className="h-24 bg-gradient-to-br from-[#12ccf7] via-[#144fd9] to-[#eb00b0] relative">
          <div className="absolute inset-0 opacity-20 mix-blend-overlay" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, rgba(255,255,255,0.6) 1px, transparent 1px), radial-gradient(circle at 70% 60%, rgba(255,255,255,0.4) 1px, transparent 1px)", backgroundSize: "24px 24px, 32px 32px" }} />
        </div>
        <div className="px-4 pb-4">
          <div className="-mt-8 mb-2">
            <div className="w-16 h-16 rounded-full bg-white p-1 shadow-sm">
              {headshot ? (
                <img src={headshot} alt={name} className="w-full h-full rounded-full object-contain bg-black/5" />
              ) : (
                <div className="w-full h-full rounded-full bg-black/5 flex items-center justify-center text-lg font-bold text-black/40">
                  {name?.[0]}
                </div>
              )}
            </div>
          </div>
          <Link to="/CandidateProfile" className="font-bold text-sm hover:text-[#144fd9]">{name}</Link>
          {headline && <p className="text-xs text-black/55 mt-0.5 leading-snug">{headline}</p>}
          {location && <p className="text-[11px] text-black/35 mt-1">{location}</p>}
        </div>
        <div className="border-t border-black/5 px-4 py-3 grid grid-cols-3 gap-2 text-center">
          <Stat label="Views" value={views} icon={Eye} />
          <Stat label="Posts" value={posts} icon={FileText} />
          <Stat label="Network" value={connections} icon={Users} />
        </div>
        <Link to="/MemberProfileEdit" className="block border-t border-black/5 px-4 py-2.5 text-[11px] text-black/45 hover:bg-black/5 hover:text-black transition-colors">
          View &amp; edit profile
        </Link>
      </div>

      {/* Nav shortcuts */}
      <nav className="rounded-2xl border-2 border-black bg-white overflow-hidden shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <ul>
          {NAV.map(({ label, icon: Icon, to }) => (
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
    </aside>
  );
}

function Stat({ label, value, icon: Icon }) {
  return (
    <div className="flex flex-col items-center">
      <Icon className="w-3.5 h-3.5 text-black/30 mb-0.5" />
      <span className="text-sm font-bold text-[#144fd9]">{Number(value || 0).toLocaleString()}</span>
      <span className="text-[10px] text-black/40 uppercase tracking-wide">{label}</span>
    </div>
  );
}