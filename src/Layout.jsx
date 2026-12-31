import { isPublicPreview } from "@/lib/publicPreview";
import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { isLaunchWindowOpen } from "@/lib/launchWindow";
import MessageNotificationBell from "@/components/messages/MessageNotificationBell";
import ThemeToggle from "@/components/shared/ThemeToggle";
import AdBanner from "@/components/shared/AdBanner";
import GAIWidget from "@/components/shared/GAIWidget";
import WelcomeVideoModal from "@/components/shared/WelcomeVideoModal";
import NotificationBell from "@/components/shared/NotificationBell";

import GlobalSearch from "@/components/search/GlobalSearch";
import MobileBottomNav from "@/components/shared/MobileBottomNav";
import PageMeta from "@/components/shared/PageMeta";
import { GAINIVERSE_LINKS, FOOTER_CREDIT, GAIN_POWER_SOCIAL } from "@/lib/gainiverseLinks";
import { Menu, X, ChevronDown } from "lucide-react";
import AccountMenu from "@/components/account/AccountMenu";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";


// Require a completed member profile before the rest of the app unlocks.
// Turned off for now so approved members can browse right after logging in.
// Approval itself is always required: see the gate below, and the matching
// member_approved rules on the entities, which are the real enforcement.
const REQUIRE_PROFILE_COMPLETION = false;

const NAV_ITEMS = [
  {
    label: "Jobs & Careers",
    children: [
      { label: "Career Center", path: "https://careercenter.gainpower.org/" },
      { label: "Talent in Transition", path: "/talent-in-transition" }
    ]
  },
  {
    label: "Directory",
    children: [
      { label: "Directory Home", path: "/democracydirectory" },
      { label: "All Organizations", path: "/democracydirectory?browse=all" },
      { label: "Nonprofits & Advocacy", path: "/democracydirectory/nonprofits" },
      { label: "Campaigns, Parties & Committees", path: "/democracydirectory/political" },
      { label: "Democracy Market", path: "/democracymarket" },
      { label: "Media & Publishers", path: "/DirectoryMedia" },
    ]
  },
  {
    label: "Community",
    children: [
      { label: "Activity Feed", path: "/ActivityFeed" },
      { label: "People", path: "/people" },
      { label: "Advisors", path: "/people?tab=advisors" },
      { label: "Become an Advisor", path: "/BecomeAdvisor" },
      { label: "Office Hours", path: "/OfficeHours" },
      { label: "Talent Taskforce", path: "/talent-taskforce" },
      { label: "MPX Employer Services", path: "/ProgramMPX" },
      { label: "Events", path: "/events" },
      { label: "Ecosystem Map", path: "/EcosystemMap" }
    ]
  },
  {
    label: "Resources",
    children: [
      { label: "Resources Hub", path: "/resources" },
      { label: "Standard RFPs", path: "/standard-rfp" },
      { label: "GAIN Power Newsletter ↗", path: "https://gainpower.substack.com" }
    ]
  },
  {
    label: "About",
    children: [
      { label: "About GAIN Power", path: "/about" },
      { label: "Honorary Advisory Council", path: "/honorary-council" },
      { label: "Diversity & Anti-Racism", path: "/diversity" },
      { label: "Pricing & Plans", path: "/pricing" },
      { label: "Help Center", path: "/Help" },
      { label: "Contact Us", path: "/contact" },
      { label: "Advertise on GAIN", path: "/AdvertiseWithGAIN" }
    ]
  }
];

export default function Layout({ children, currentPageName }) {
  const { user, isAuthenticated: isAuth, isLoadingAuth, gainAccount } = useAuth();
  const [isCheckingProfile, setIsCheckingProfile] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const searchRef = useRef(null);

  const PUBLIC_PAGES = [
    // People is deliberately absent: the member directory is behind the beta gate,
    // so a visitor is sent to the waitlist and a pending member to PendingApproval.
    "Home", "Jobs", "Directory", "DirectoryNonprofits", "DirectoryPolitical", "DirectoryMedia", "Resources", "ThoughtLeadership",
    "ThoughtLeadershipDetail", "Posts", "PostDetail", "OrgProfile",
    "MemberProfileView", "JobDetail", "Events", "EventDetail", "About", "Diversity",
    "Contact", "OurStory", "Pricing", "WhyListYourOrg", "Post a Job", "EmployerAccess", "HonoraryCouncil",
    "Waitlist", "Login", "Register", "ForgotPassword", "ResetPassword",
    "GetInvolved", "ProgramEvents", "SubmitSpotlight", "ProgramMPX", "SubmitStoryIdea",
    // Legal pages must be readable without an account (SMS carriers and visitors check them).
    "PrivacyPolicy", "TermsOfService", "CookiePolicy", "RecommendationGuidelines",
    "CodeOfConduct", "NDA",
    // Someone who cannot sign in still needs a way to say so.
    "SubmitFeedback"
  ];

  useEffect(() => {
    if (isLoadingAuth) return;

    // Not authenticated — redirect to waitlist, except while the temporary
    // open-house window is running, when the page is shown instead.
    if (!isAuth || !user) {
      if (!isAuth && !PUBLIC_PAGES.includes(currentPageName) && !isLaunchWindowOpen()) {
        window.location.href = '/Apply';
        return;
      }
      setIsCheckingProfile(false);
      return;
    }

    // Authenticated — platform admins skip the gate entirely. The moderator role is
    // a content-review seat: it holds no onboarding or account privileges, so it
    // runs the same gate as any other member.
    if (user.role === 'admin') {
      setIsCheckingProfile(false);
      return;
    }

    // Profile-completion and auth-flow pages must never be gated, otherwise the
    // gate would redirect back to the same page forever.
    const FLOW_PAGES = ['Apply', 'PendingApproval', 'MemberProfileEdit', 'Login', 'Register', 'ForgotPassword', 'ResetPassword'];
    if (FLOW_PAGES.includes(currentPageName)) {
      setIsCheckingProfile(false);
      return;
    }

    // Other public pages stay browsable without a completed profile (public content).
    // Home is intentionally excluded: for signed-in members it renders the activity
    // feed, so it must run the same completion gate as the rest of the app.
    if (PUBLIC_PAGES.includes(currentPageName) && currentPageName !== 'Home') {
      setIsCheckingProfile(false);
      return;
    }

    // During the temporary open house, pages are open to everyone.
    if (isLaunchWindowOpen()) {
      setIsCheckingProfile(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const profile = gainAccount?.profile || null;
        if (cancelled) return;
        if (profile && profile.status === "approved") {
          // Approved members must still carry the required identity fields.
          // Anyone missing phone, email, location, or current employer is sent
          // to finish their profile before they can use the platform.
          const hasRequiredIdentity =
            profile.phone_number && profile.user_email &&
            profile.location && profile.current_employer;
          if (REQUIRE_PROFILE_COMPLETION && !hasRequiredIdentity) {
            navigate("/MemberProfileEdit");
            return;
          }
          setIsCheckingProfile(false);
          return;
        }
        if (profile && profile.status === "pending_approval" && currentPageName !== "PendingApproval") {
          navigate("/PendingApproval");
          return;
        }
        // No approved profile — check if they have an approved access application
        const apps = await base44.entities.AccessApplication.filter({ email: user.email }, null, 5);
        const approvedApp = apps.find(a => a.status === "approved");
        if (approvedApp && !profile && currentPageName !== "Apply") {
          navigate("/Apply");
          return;
        }
        // No approved application → gate at PendingApproval
        if (currentPageName !== "PendingApproval" && currentPageName !== "Apply") {
          navigate("/PendingApproval");
        } else {
          setIsCheckingProfile(false);
        }
      } catch (e) {
        // ignore profile check errors
      }
      if (!cancelled) setIsCheckingProfile(false);
    })();

    return () => { cancelled = true; };
  }, [currentPageName, isAuth, isLoadingAuth, user, gainAccount, navigate]);

  useEffect(() => {
    if (searchOpen && searchRef.current) searchRef.current.focus();
  }, [searchOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/democracydirectory?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const isAdmin = user?.role === "admin";
  const compareHome = isAdmin && currentPageName === "Home" && new URLSearchParams(window.location.search).get("layout") !== "classic";
  const visitorHome = compareHome && (isPublicPreview() || new URLSearchParams(window.location.search).get("homeView") === "visitor");
  const showMemberControls = isAuth && !visitorHome;

  return (
    <div className="w-full min-w-0 min-h-screen bg-white text-black font-sans">
      {currentPageName !== "Home" && <PageMeta title={currentPageName} />}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        :root {
          --accent-cyan: #12ccf7;
          --accent-lime: #bffa30;
          --accent-pink: #000000;
          --accent-mint: #48f1d0;
          --accent-blue: #144fd9;
          --accent-lilac: #000000;
          --accent-green: #22b370;
        }
        body { font-family: 'Poppins', sans-serif; }
        * { font-family: 'Poppins', sans-serif; }
      `}</style>

      {/* Top Bar */}
      <header className="sticky top-0 z-50 bg-white border-b border-black/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 md:max-xl:h-auto md:max-xl:min-h-16 md:max-xl:flex-wrap md:max-xl:pt-3">
            {/* Logo */}
            <Link to="/" aria-label="GAIN Power home" className="flex items-center shrink-0">
              <img src="https://base44.app/api/apps/698df6f8e4033c78a98bc691/files/mp/public/698df6f8e4033c78a98bc691/99569205d5f035452da809c97bedcdf3_gainpower-pill-logo.png" alt="GAIN Power" className="h-10 lg:h-11 w-auto" />
            </Link>

            {/* Desktop Nav */}
            <nav aria-label="Main navigation" className="hidden md:flex items-center gap-0 md:max-xl:order-last md:max-xl:basis-full md:max-xl:justify-center md:max-xl:gap-3 md:max-xl:mt-2 md:max-xl:border-t md:max-xl:border-black/10">
              {NAV_ITEMS.map((item) =>
                item.children ? (
                  <DropdownMenu key={item.label}>
                    <DropdownMenuTrigger asChild>
                      <button className="px-1.5 xl:px-2 py-2 text-[13px] font-medium flex items-center gap-1 transition-all duration-200 rounded-lg text-black/70 hover:bg-[#bffa30] hover:text-black hover:shadow-sm data-[state=open]:bg-[#bffa30] data-[state=open]:text-black whitespace-nowrap">
                        {item.label}
                        <ChevronDown className="w-3 h-3" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="min-w-[180px]">
                      {item.children.map((child) => (
                        <DropdownMenuItem key={child.label} asChild>
                          {child.path && child.path.startsWith('http') ? (
                            <a href={child.path} target="_blank" rel="noopener noreferrer" className="cursor-pointer">
                              {child.label}
                            </a>
                          ) : (
                            <Link to={child.path || `/${child.page}`} className="cursor-pointer">
                              {child.label}
                            </Link>
                          )}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Link
                    key={item.label}
                    to={item.path || `/${item.page}`}
                    className={`px-1.5 xl:px-2 py-2 text-[13px] font-medium transition-colors whitespace-nowrap ${
                      item.label === "Join"
                        ? "bg-black text-white rounded-full px-3.5 hover:bg-black/80"
                        : "text-black/70 hover:text-black"
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              )}
            </nav>

            {/* Right Side */}
            <div className="flex items-center gap-1.5">
              <ThemeToggle />
              <Link to="/Pricing" className="hidden md:flex items-center justify-center px-3 py-1.5 bg-[#12ccf7] text-black text-xs font-bold uppercase tracking-wide rounded-full hover:bg-[#12ccf7]/90 transition-colors shrink-0">
                Join
              </Link>
              <a href="https://secure.actblue.com/donate/politicalpower" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center px-3.5 py-1.5 bg-black text-[#bffa30] text-xs font-extrabold uppercase tracking-wide rounded-full hover:bg-black/80 ring-1 ring-black transition-colors shrink-0 shadow-sm">
                Donate
              </a>
              {showMemberControls && <NotificationBell user={user} />}
              {showMemberControls && <MessageNotificationBell user={user} />}
              {showMemberControls && <AccountMenu user={user} isAdmin={isAdmin} />}
              <GlobalSearch />
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle navigation" aria-expanded={mobileOpen} className="md:hidden p-2 rounded-full hover:bg-black/5 transition-colors"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-black/10 bg-white">
            <div className="p-4 border-b border-black/10 space-y-3">
              <Link to="/AddToHomeScreen" onClick={() => setMobileOpen(false)} className="block">
                <Button variant="outline" className="w-full border-slate-200 text-black hover:bg-slate-50 rounded-full h-10 text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2">
                  <span className="text-lg leading-none">📱</span> Install App
                </Button>
              </Link>
              <Link to="/MobileJobDiscover" onClick={() => setMobileOpen(false)} className="block">
                <Button variant="outline" className="w-full border-2 border-black text-black hover:bg-black/5 rounded-full h-10 text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2">
                  <span className="text-lg leading-none">🔥</span> Swipe Jobs
                </Button>
              </Link>
              <Link to="/post-a-job" onClick={() => setMobileOpen(false)} className="block">
                <Button className="w-full bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full h-10 text-sm font-bold uppercase tracking-wider">
                  Post a Job
                </Button>
              </Link>
            </div>
            <nav className="px-4 py-4 space-y-1">
              {NAV_ITEMS.map((item) =>
                item.children ? (
                  <div key={item.label}>
                    <p className="px-3 py-2 text-xs font-semibold text-black/40 uppercase tracking-wider">{item.label}</p>
                    {item.children.map((child) => (
                      child.path && child.path.startsWith('http') ? (
                        <a
                          key={child.label}
                          href={child.path}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setMobileOpen(false)}
                          className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6"
                        >
                          {child.label}
                        </a>
                      ) : (
                        <Link
                          key={child.label}
                          to={child.path || `/${child.page}`}
                          onClick={() => setMobileOpen(false)}
                          className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6"
                        >
                          {child.label}
                        </Link>
                      )
                    ))}
                  </div>
                ) : (
                  <Link
                    key={item.label}
                    to={item.path || `/${item.page}`}
                    onClick={() => setMobileOpen(false)}
                    className="block px-3 py-2 text-sm font-medium text-black/70 hover:text-black hover:bg-black/5 rounded-lg"
                  >
                    {item.label}
                  </Link>
                )
              )}

              {showMemberControls && (
                <>
                  <div className="pt-3 border-t border-black/5">
                    <p className="px-3 py-2 text-xs font-semibold text-black/40 uppercase tracking-wider">For Individuals</p>
                    <Link to="/MemberProfileEdit" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Edit Profile</Link>
                    <Link to="/MyConnections" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">My Allies</Link>
                    <Link to="/MySessions" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Coaching</Link>
                    <Link to="/Jobs" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Find a Campaign</Link>
                    {/* Temporarily hidden — training hub returns later. */}
                    <Link to="/democracymarket" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Browse the Democracy Market</Link>
                  </div>
                  <div>
                    <p className="px-3 py-2 text-xs font-semibold text-black/40 uppercase tracking-wider">For Organizations</p>
                    <Link to="/democracymarket" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Find firms in the Democracy Market</Link>
                    <Link to="/OrgJobDashboard" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Employer Dashboard</Link>
                    <Link to="/OrgDashboard" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">My Organizations</Link>
                    <Link to="/ProgramMPX" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-[#144fd9] font-semibold hover:text-black hover:bg-black/5 rounded-lg pl-6">MPX Employer Services</Link>
                    <Link to="/post-a-job" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Post a Job</Link>
                    <Link to="/RateSheet" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Pricing &amp; Plans</Link>
                    <Link to="/WhyListYourOrg" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Why Join GAIN?</Link>
                    <Link to="/Apply?intent=org" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Create an Organization Page</Link>
                  </div>
                  <div className="pt-3 border-t border-black/5">
                    <p className="px-3 py-2 text-xs font-semibold text-black/40 uppercase tracking-wider">My Account</p>
                    <Link to="/GettingStarted" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-black/5 rounded-lg pl-6">Getting Started</Link>
                    {user?.role === "moderator" && (
                      <Link to="/AdminModeration" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Moderation Queue</Link>
                    )}
                    <Link to="/UserDashboard" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">My Dashboard</Link>
                    <Link to="/MemberProfileEdit" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Edit Profile</Link>
                    <Link to="/CandidateProfile" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Saved Jobs &amp; Endorsements</Link>
                    <Link to="/MyConnections" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">My Network</Link>
                    <Link to="/MySessions" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Sessions &amp; Advising</Link>
                    <Link to="/MyDigitalProducts" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Tools &amp; Resources</Link>
                    <Link to="/MembershipManagement" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Membership</Link>
                    <Link to="/Referral" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Refer &amp; Earn</Link>
                    <Link to="/UserSettings" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Settings</Link>
                    {isAdmin && (
                      <>
                        <Link to="/AdminDashboard" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-blue-600 font-semibold hover:bg-black/5 rounded-lg pl-6">Admin Dashboard</Link>
                        <Link to="/AdminSignups" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Signup Roster</Link>
                      </>
                    )}
                    <button onClick={() => base44.auth.logout()} className="block w-full text-left px-3 py-2 text-sm text-red-500 font-semibold hover:bg-black/5 rounded-lg pl-6">Sign Out</button>
                  </div>
                </>
              )}
            </nav>
          </div>
        )}
      </header>

      {compareHome && <nav aria-label="Homepage preview" className="flex items-center justify-center flex-wrap gap-2 bg-black text-white py-2 text-xs">
        <span className="hidden sm:inline mr-2 text-neutral-300">Admin preview</span>
        {[[false,"Home · Logged in"],[true,"Home · Logged out"]].map(([visitor,title])=>{
          const params = new URLSearchParams(window.location.search);
          params.set("homeView",visitor?"visitor":"member");
          if(!visitor) params.set("preview","off");
          const active=visitor===visitorHome;
          return <a key={title} href={"?"+params.toString()} aria-current={active?"page":undefined} className={"rounded-full px-3 py-2 font-bold "+(active?"bg-[#bffa30] text-black":"bg-neutral-800 text-white hover:bg-neutral-700")}>{title}</a>
        })}
      </nav>}
      {/* Main Content */}
      <main className="pb-14 lg:pb-0">
        {isCheckingProfile && (currentPageName !== "Home" || isAuth) ? (
          <div className="flex items-center justify-center min-h-[50vh]">
            <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin"></div>
          </div>
        ) : (
          children
        )}
      </main>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <AdBanner placement="global_bottom" className="h-24 md:h-28" />
      </div>

      {/* The AI assistant stays off the signed-in home dashboard, where the
          feed itself is the focus. It is still available on every other page. */}
      {!(showMemberControls && currentPageName === "Home") && <GAIWidget />}
      <WelcomeVideoModal />
      <MobileBottomNav />

      {/* Footer */}
      <footer className="border-t border-black/10 bg-black text-white mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            <div>
              <div className="mb-4 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png" alt="GAIN Power icon" className="w-8 h-8 rounded-lg object-cover shrink-0" />
                  <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/c0540f4fb_WhiteOfficial2023GAINPowerLogowide2500x500px.png" alt="GAIN Power" className="h-5 w-auto" />
                </div>
              </div>
              <p className="text-white/50 text-sm leading-relaxed">
                A leadership network for pro-democracy professionals — connect, learn, and grow together.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Explore</h4>
              <div className="space-y-2">
                <Link to="/democracydirectory" className="block text-sm text-white/50 hover:text-white">Democracy Directory</Link>
                <Link to="/jobs" className="block text-sm text-white/50 hover:text-white">Jobs</Link>
                <Link to="/events" className="block text-sm text-white/50 hover:text-white">Events</Link>
                <Link to="/posts" className="block text-sm text-white/50 hover:text-white">Posts</Link>
                <Link to="/democracymarket" className="block text-sm text-white/50 hover:text-white">Democracy Market</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Programs</h4>
              <div className="space-y-2">
                <Link to="/Programs/RootsCamp" className="block text-sm text-white/50 hover:text-white">RootsCamp</Link>
                <Link to="/ProgramCareerFairs" className="block text-sm text-white/50 hover:text-white">Career Fairs</Link>
                <Link to="/talent-in-transition" className="block text-sm text-white/50 hover:text-white">Talent in Transition</Link>
                <Link to="/ProgramMPX" className="block text-sm text-white/50 hover:text-white">MPX Employer Services</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Help &amp; Resources</h4>
              <div className="space-y-2">
                <Link to="/Help" className="block text-sm text-white/50 hover:text-white">Help Center</Link>
                <Link to="/Apply" className="block text-sm text-white/50 hover:text-white">Create Your Profile</Link>
                <Link to="/Apply?intent=org" className="block text-sm text-white/50 hover:text-white">Create an Organization</Link>
                <Link to="/post-a-job" className="block text-sm text-white/50 hover:text-white">Post a Job</Link>
                <Link to="/democracymarket" className="block text-sm text-white/50 hover:text-white">Democracy Market</Link>
                <Link to="/people" className="block text-sm text-white/50 hover:text-white">Networking Guide</Link>
                <Link to="/SubmitFeedback" state={{ from: window.location.pathname, type: "bug" }} className="block text-sm text-[#bffa30] hover:text-white mt-2">Report a Bug / Feedback</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Organization</h4>
              <div className="space-y-2">
                <Link to="/about" className="block text-sm text-white/50 hover:text-white">About</Link>
                <Link to="/honorary-council" className="block text-sm text-white/50 hover:text-white">Honorary Advisory Council</Link>
                <Link to="/diversity" className="block text-sm text-[#bffa30] hover:text-white">Diversity & Anti-Racism</Link>
                <Link to="/WhyListYourOrg" className="block text-sm text-white/50 hover:text-white">Why List Your Org</Link>
                <Link to="/contact" className="block text-sm text-white/50 hover:text-white">Contact</Link>
                <Link to="/pricing" className="block text-sm text-white/50 hover:text-white">Pricing</Link>
                <Link to="/RateSheet" className="block text-sm text-white/50 hover:text-white">Rate Sheet</Link>
                <Link to="/Apply" className="block text-sm text-white/50 hover:text-white">Join / Donate</Link>
              </div>
            </div>
          </div>
          {/* Compact credit + expandable GAINiverse + social */}
          <div className="border-t border-white/10 mt-12 pt-8 space-y-6">
            <p className="text-sm text-white/60 leading-relaxed max-w-3xl">
              {FOOTER_CREDIT.segments.map((seg, i) =>
                seg.plain ? (
                  <span key={i}>{seg.text}</span>
                ) : (
                  <a key={i} href={seg.url} target="_blank" rel="noopener noreferrer" className="text-white underline-offset-2 hover:underline hover:text-[#12ccf7]">{seg.text}</a>
                )
              )}
            </p>
            <p className="text-xs text-white/40 leading-relaxed max-w-3xl">
              GAIN Power is a project of GAIN Power, LLC and is not a 501(c)(3). <a href="https://globalgain.org/" target="_blank" rel="noopener noreferrer" className="text-white/60 underline-offset-2 hover:underline hover:text-[#12ccf7]">Global GAIN</a> is our affiliated 501(c)(3) nonprofit.
            </p>

            <details className="group">
              <summary className="cursor-pointer list-none flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white">
                <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
                Explore the GAINiverse
              </summary>
              <p className="text-xs text-white/40 mt-3 mb-4 max-w-2xl">Connected organizations, programs, and tools supporting the people who power democracy.</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2">
                {GAINIVERSE_LINKS.map((item) => (
                  <a key={item.name} href={item.url} target="_blank" rel="noopener noreferrer" className="text-sm text-white/60 hover:text-[#12ccf7] py-1 truncate">
                    {item.name}
                  </a>
                ))}
              </div>
            </details>

            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {GAIN_POWER_SOCIAL.map((item) => (
                <a key={item.name} href={item.url} target="_blank" rel="noopener noreferrer" className="text-xs text-white/50 hover:text-white">{item.name}</a>
              ))}
            </div>
          </div>

          <div className="border-t border-white/10 mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs text-white/40">GAIN Power is a project of the GAINiverse. © {new Date().getFullYear()} GAIN Power, LLC. All rights reserved. · <a href="mailto:amy@gainpower.org" className="hover:text-white/70">amy@gainpower.org</a></p>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              <Link to="/diversity" className="text-xs text-white/50 hover:text-white">Diversity · Equity · Inclusion · Accessibility · Anti-Racism</Link>
              <Link to="/terms" className="text-xs text-white/50 hover:text-white">Terms of Use</Link>
              <Link to="/privacy" className="text-xs text-white/50 hover:text-white">Privacy Policy</Link>
              <Link to="/recommendation-guidelines" className="text-xs text-white/30 hover:text-white/60">Recommendation Guidelines</Link>
              <Link to="/cookie-policy" className="text-xs text-white/30 hover:text-white/60">Cookie Policy</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}