import React, { Fragment } from "react";
import { Link } from "react-router-dom";
import {
  User, Bookmark, Users, Calendar, BookOpen, FolderOpen, Building2,
  Crown, Share2, Settings, Shield, Sparkles, Lock, LogOut, Maximize2, X
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import {
  DropdownMenuItem, DropdownMenuSeparator, DropdownMenuSub,
  DropdownMenuSubTrigger, DropdownMenuPortal, DropdownMenuSubContent
} from "@/components/ui/dropdown-menu";

// Stacked brand lockup, white type with the cyan button, for dark surfaces.
export const ACCOUNT_BRAND_LOGO =
  "https://base44.app/api/apps/698df6f8e4033c78a98bc691/files/mp/public/698df6f8e4033c78a98bc691/c97bdfccd_880843e56_GAINPowerLogoStackedTransparentPowerWhitewithButtoninCyan.png";

const MY_ACCOUNT = [
  { to: "/UserDashboard", icon: User, tile: "bg-blue-50 text-blue-600 group-hover:bg-blue-100", label: "My Dashboard", desc: "Overview of your activity" },
  { to: "/MemberProfileEdit", icon: User, tile: "bg-green-50 text-green-600 group-hover:bg-green-100", label: "Edit Profile", desc: "Update your member profile" },
  { to: "/CandidateProfile", icon: Bookmark, tile: "bg-green-50 text-green-600 group-hover:bg-green-100", label: "Saved Jobs & Endorsements", desc: "Saved jobs and advisor endorsements" },
  { to: "/MyConnections", icon: Users, tile: "bg-amber-50 text-amber-600 group-hover:bg-amber-100", label: "My Network", desc: "View your connections" },
  { to: "/MySessions", icon: Calendar, tile: "bg-purple-50 text-purple-600 group-hover:bg-purple-100", label: "Sessions & Advising", desc: "Manage your career advising" },
  { to: "/MyDigitalProducts", icon: BookOpen, tile: "bg-black/5 text-black group-hover:bg-black/10", label: "Tools & Resources", desc: "Your digital products" },
  { to: "/VendorAnswers", icon: FolderOpen, tile: "bg-teal-50 text-teal-600 group-hover:bg-teal-100", label: "Answer Library", desc: "Answers reused on every standard RFP" },
  { to: "/OrgDashboard", icon: Building2, tile: "bg-cyan-50 text-cyan-600 group-hover:bg-cyan-100", label: "My Organizations", desc: "Manage your org profiles, jobs, and team" },
];

const SETTINGS_LINKS = [
  { to: "/GettingStarted", icon: Sparkles, label: "Getting Started", desc: "What to do first and what you can do next" },
  { to: "/MembershipManagement", icon: Crown, label: "Membership" },
  { to: "/Referral", icon: Share2, label: "Refer & Earn" },
  { to: "/UserSettings", icon: Settings, label: "Settings" },
];

const ADMIN_TOP = [
  { to: "/AdminToday", label: "Today" },
  { to: "/AdminDashboard", label: "Admin Dashboard" },
  { to: "/AdminTasks", label: "Admin Tasks" },
  { to: "/AdminRevenue", label: "Revenue Dashboard" },
  { to: "/SecurityPublishGate", label: "Security Publish Gate", icon: Lock },
];

const ADMIN_GROUPS = [
  {
    label: "CRM & Users",
    items: [
      { to: "/AdminCRM", label: "Unified CRM (New)", highlight: "text-[#144fd9] font-bold bg-blue-50" },
      { to: "/AdminOrgEnricher", label: "AI Org Builder", highlight: "text-purple-600 font-bold bg-purple-50" },
      { to: "/AdminMembers", label: "Member CRM" },
      { to: "/AdminVerifications", label: "Verification Requests" },
      { to: "/AdminOrgs", label: "Org CRM" },
      { to: "/AdminTaxonomyReview", label: "Taxonomy Review" },
      { to: "/AdminOrgStatus", label: "Org Status Dashboard" },
      { to: "/AdminApplicationStatus", label: "Application Status" },
      { to: "/AdminApplications", label: "Applications" },
      { to: "/AdminSignups", label: "Signup Roster" },
      { to: "/AdminWaitlist", label: "Waitlist Signups" },
      { to: "/AdminAdvisors", label: "Advisors & Moderation" },
      { to: "/RecruiterDashboard", label: "Recruiter Jobs Feed" },
      { to: "/AdminFirmImport", label: "Bulk Import Firms" },
    ],
  },
  {
    label: "Content & Site",
    items: [
      { to: "/LinkedInAgent", label: "LinkedIn Auto-Poster", highlight: "text-blue-600 font-bold bg-blue-50" },
      { to: "/AdminHomepage", label: "Front Page Curation" },
      { to: "/AdminDirectoryAnalytics", label: "Directory Analytics" },
      { to: "/AdminOrgFeeds", label: "Org Job Feeds" },
      { to: "/AdminJobOrgMatching", label: "Job ↔ Org Matching" },
      { to: "/AdminDigitalResources", label: "Tools & Resources" },
      { to: "/AdminThoughtLeadership", label: "Thought Leadership Articles" },
      { to: "/AdminDirectoryRequests", label: "Directory Requests" },
      { to: "/AdminContentTemplates", label: "Content Templates" },
      { to: "/AdminMediaLibrary", label: "Media Library" },
      { to: "/AdminStandards", label: "GAIN Standards" },
      { to: "/VendorScoreDashboard", label: "Vendor Scoreboard" },
      { to: "/AdminAds", label: "Advertisements" },
      { to: "/AdminBadges", label: "Badges" },
      { to: "/AdminPolls", label: "Polls" },
      { to: "/AdminEmailTemplates", label: "Email Templates" },
      { to: "/AdminTransactionalEmails", label: "Transactional Emails" },
      { to: "/AdminEcosystemGaps", label: "Ecosystem Gaps" },
      { to: "/AdminProfileCompleteness", label: "Member Profile Completeness" },
      { to: "/AdminOrgCompleteness", label: "Org Profile Completeness" },
    ],
  },
  {
    label: "System & Security",
    items: [
      { to: "/AdminAccessCodes", label: "Access Control" },
      { to: "/AdminDomainAllowlist", label: "Domain Allowlist" },
      { to: "/AdminSpamLog", label: "Spam Log" },
      { to: "/AdminHubSync", label: "Hub Sync" },
      { to: "/AdminShareImages", label: "Share Images" },
      { to: "/AdminFeedback", label: "Bug Tracker & Feedback" },
      { to: "/AdminModeration", label: "Moderation Queue" },
    ],
  },
];

function SignOut() {
  return (
    <button
      onClick={() => base44.auth.logout()}
      className="flex items-center gap-1 text-sm font-semibold text-red-500 hover:text-red-600 transition-colors"
    >
      <LogOut className="w-4 h-4" /> Sign Out
    </button>
  );
}

export default function AccountMenuContent({
  user, isAdmin, variant = "dropdown", onExpand, onNavigate, onClose,
}) {
  const isPage = variant === "page";
  const go = () => onNavigate?.();

  if (isPage) {
    return (
      <div className="fixed inset-0 z-[100] bg-white overflow-y-auto">
        <div className="bg-black text-white">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <img src={ACCOUNT_BRAND_LOGO} alt="GAIN Power" className="h-12 w-auto shrink-0" />
              <div className="min-w-0">
                <p className="font-black uppercase text-lg sm:text-xl leading-none">Your Workspace</p>
                <p className="text-white/60 text-xs mt-1 truncate">{user?.full_name || user?.email}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close full page menu"
              className="p-2 rounded-full hover:bg-white/10 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className={`max-w-6xl mx-auto px-5 sm:px-8 py-10 grid gap-10 items-start ${isAdmin ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          <section>
            <h2 className="font-bold text-xs uppercase tracking-wider text-black/40 mb-5">My Account</h2>
            <div className="space-y-5">
              {MY_ACCOUNT.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.to} to={item.to} onClick={go} className="flex items-start gap-3 group">
                    <div className={`p-2.5 rounded-lg transition-colors ${item.tile}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-black group-hover:text-[#12ccf7] transition-colors">{item.label}</h3>
                      <p className="text-xs text-black/50 mt-0.5">{item.desc}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="font-bold text-xs uppercase tracking-wider text-black/40 mb-5">Settings &amp; More</h2>
            <div className="space-y-5">
              {user?.role === "moderator" && (
                <Link to="/AdminModeration" onClick={go} className="block group">
                  <h3 className="text-sm font-semibold text-black group-hover:text-[#12ccf7] transition-colors flex items-center gap-2">
                    <Shield className="w-4 h-4" /> Moderation Queue
                  </h3>
                  <p className="text-xs text-black/45 mt-1">Review flagged posts and member reports</p>
                </Link>
              )}
              {SETTINGS_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.to} to={item.to} onClick={go} className="block group">
                    <h3 className="text-sm font-semibold text-black group-hover:text-[#12ccf7] transition-colors flex items-center gap-2">
                      <Icon className="w-4 h-4" /> {item.label}
                    </h3>
                    {item.desc && <p className="text-xs text-black/45 mt-1">{item.desc}</p>}
                  </Link>
                );
              })}
              <div className="pt-5 border-t border-black/10">
                <SignOut />
              </div>
            </div>
          </section>

          {isAdmin && (
            <section>
              <h2 className="font-bold text-xs uppercase tracking-wider text-black/40 mb-5 flex items-center gap-2">
                <Shield className="w-4 h-4" /> Admin Center
              </h2>
              <div className="space-y-4">
                {ADMIN_TOP.map((item) => (
                  <Link key={item.to} to={item.to} onClick={go} className="flex items-center gap-2 text-sm font-semibold text-black hover:text-[#144fd9] transition-colors">
                    {item.icon && <item.icon className="w-4 h-4" />} {item.label}
                  </Link>
                ))}
              </div>
              <div className="mt-7 space-y-6">
                {ADMIN_GROUPS.map((group) => (
                  <div key={group.label}>
                    <h3 className="text-[11px] font-bold uppercase tracking-wider text-black/35 mb-2">{group.label}</h3>
                    <div className="space-y-1.5">
                      {group.items.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={go}
                          className="block text-sm text-black/70 hover:text-[#144fd9] transition-colors"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex">
      <div className="w-[30%] bg-black relative hidden sm:block">
        <div className="relative p-6 h-full flex flex-col justify-between">
          <img src={ACCOUNT_BRAND_LOGO} alt="GAIN Power" className="h-12 w-auto" />
          <div>
            <h3 className="text-white font-black text-xl leading-tight uppercase">Your Workspace</h3>
            <p className="text-white/70 font-medium text-xs mt-2">Manage your profile, network, and settings.</p>
          </div>
        </div>
      </div>

      <div className="w-full sm:w-[70%] p-6 grid grid-cols-2 gap-6">
        <div>
          <h3 className="font-bold text-xs uppercase tracking-wider text-black/40 mb-4">My Account</h3>
          <div className="space-y-4">
            {MY_ACCOUNT.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.to} to={item.to} className="flex items-start gap-3 group">
                  <div className={`p-2 rounded-lg transition-colors ${item.tile}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-black group-hover:text-[#12ccf7] transition-colors">{item.label}</h4>
                    <p className="text-xs text-black/50">{item.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="border-l border-black/5 pl-6">
          <h3 className="font-bold text-xs uppercase tracking-wider text-black/40 mb-4">Settings &amp; More</h3>
          <div className="space-y-4">
            {user?.role === "moderator" && (
              <Link to="/AdminModeration" className="block group">
                <h4 className="text-sm font-semibold text-black group-hover:text-[#12ccf7] transition-colors flex items-center gap-2">
                  <Shield className="w-4 h-4" /> Moderation Queue
                </h4>
                <p className="text-xs text-black/45 mt-1">Review flagged posts and member reports</p>
              </Link>
            )}
            {SETTINGS_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.to} to={item.to} className="block group">
                  <h4 className="text-sm font-semibold text-black group-hover:text-[#12ccf7] transition-colors flex items-center gap-2">
                    <Icon className="w-4 h-4" /> {item.label}
                  </h4>
                  {item.desc && <p className="text-xs text-black/45 mt-1">{item.desc}</p>}
                </Link>
              );
            })}

            {isAdmin && (
              <div className="pt-4 border-t border-black/5 mt-4">
                <h3 className="font-bold text-sm text-black mb-4 flex items-center gap-2">
                  <Shield className="w-4 h-4" /> Admin Center
                </h3>
                <div className="space-y-3">
                  {ADMIN_TOP.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="block text-sm text-black/70 hover:text-[#144fd9] transition-colors flex items-center gap-2"
                    >
                      {item.icon && <item.icon className="w-4 h-4" />} {item.label}
                    </Link>
                  ))}
                  {ADMIN_GROUPS.map((group) => (
                    <DropdownMenuSub key={group.label}>
                      <DropdownMenuSubTrigger className="text-sm text-black/70 hover:text-[#144fd9] transition-colors py-0 px-0 h-auto cursor-pointer focus:bg-transparent data-[state=open]:bg-transparent">
                        {group.label}
                      </DropdownMenuSubTrigger>
                      <DropdownMenuPortal>
                        <DropdownMenuSubContent>
                          {group.items.map((item) => (
                            <Fragment key={item.to}>
                              <DropdownMenuItem asChild>
                                <Link to={item.to} className={`cursor-pointer ${item.highlight || ""}`}>
                                  {item.label}
                                </Link>
                              </DropdownMenuItem>
                              {item.highlight && <DropdownMenuSeparator />}
                            </Fragment>
                          ))}
                        </DropdownMenuSubContent>
                      </DropdownMenuPortal>
                    </DropdownMenuSub>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-black/5">
              <SignOut />
              {onExpand && (
                <button
                  onClick={onExpand}
                  className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-black/45 hover:text-black transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" /> Open as full page
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}