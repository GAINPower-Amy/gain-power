import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "./utils";
import { base44 } from "@/api/base44Client";
import MessageNotificationBell from "@/components/messages/MessageNotificationBell";
import AIChatWidget from "@/components/shared/AIChatWidget";
import FeedbackWidget from "@/components/shared/FeedbackWidget";
import NotificationBell from "@/components/shared/NotificationBell";
import PageMeta from "@/components/shared/PageMeta";
import {
  Search, Menu, X, ChevronDown, User, Building2, Bookmark,
  Settings, LogOut, Briefcase, Calendar, FileText, Users, Heart,
  Globe, Award, Mic, Monitor, Gift, BookOpen, Crown, BarChart2, Ticket, MessageSquarePlus, Key, Share2, Star, Shield
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

const NAV_ITEMS = [
  {
    label: "Talent", icon: Users, children: [
      { label: "Browse Talent", page: "People" },
      { label: "Featured Talent", page: "People" },
      { label: "Talent Categories", page: "People" },
    ]
  },
  { label: "Jobs", page: "Jobs", icon: Briefcase },
  {
    label: "Organizations", icon: Building2, children: [
      { label: "All Organizations", page: "Directory" },
      { label: "Campaigns", page: "DirectoryCampaigns" },
      { label: "Nonprofits & Advocacy", page: "DirectoryNonprofits" },
    ]
  },
  {
    label: "Services", icon: Building2, children: [
      { label: "Browse All Services", page: "DirectoryConsultants" },
      { label: "Digital & Advertising", path: "/DirectoryConsultants?q=Digital+%26+Advertising" },
      { label: "Fundraising", path: "/DirectoryConsultants?q=Fundraising" },
      { label: "Field & Organizing", path: "/DirectoryConsultants?q=Field+%26+Organizing" },
      { label: "Data, Tech & CRM", path: "/DirectoryConsultants?q=Data%2C+Tech+%26+CRM" },
      { label: "Polling & Research", path: "/DirectoryConsultants?q=Polling+%26+Research" },
      { label: "Direct Mail & Creative", path: "/DirectoryConsultants?q=Direct+Mail+%26+Creative" },
      { label: "Compliance, Legal & Finance", path: "/DirectoryConsultants?q=Compliance%2C+Legal+%26+Finance" },
      { label: "HR, Payroll & Benefits", path: "/DirectoryConsultants?q=HR%2C+Payroll+%26+Benefits" },
    ]
  },
  { label: "Events", page: "Events", icon: Calendar },
  {
    label: "Learning", icon: BookOpen, children: [
      { label: "Career Advice & Office Hours", path: "/OfficeHours" },
      { label: "Resource Library", page: "Resources" },
      { label: "Career Path", path: "/CareerPath" },
      { label: "Interview Simulator", path: "/InterviewSimulator" },
      { label: "Salary Benchmarking", path: "/SalaryBenchmarking" },
      { label: "AI Democracy Career Coach", path: "/CareerAgent" },
      { label: "Powerful IDEA Awards", path: "/Programs/PowerfulIDEA" },
      { label: "RootsCamp", path: "/Programs/RootsCamp" },
      { label: "Virtual Career Fairs", page: "ProgramCareerFairs" },
      { label: "Employer Services (MPX)", page: "ProgramMPX" },
    ]
  },
  {
    label: "Content", icon: Monitor, children: [
      { label: "Global Activity Feed", page: "ActivityFeed" },
      { label: "Thought Leadership", page: "ThoughtLeadership" },
      { label: "For You (Personalized)", path: "/PersonalizedFeed" },
      { label: "Digital Marketplace", path: "/DigitalMarketplace" },
    ]
  },
  {
    label: "About", icon: Users, children: [
      { label: "About GAIN", page: "About" },
      { label: "Platform Analytics", path: "/Analytics" },
      { label: "Our Team", page: "TeamPage" },
      { label: "Honorary Council", page: "HonoraryCouncil" },
      { label: "Rate Sheet", page: "RateSheet" },
      { label: "Contact", page: "Contact" },
    ]
  },
  {
    label: "Help", icon: Users, children: [
      { label: "Help Center", page: "Help" },
      { label: "Create Your Profile", path: "/GuideDetail?slug=create-member-profile" },
      { label: "Create an Organization", path: "/GuideDetail?slug=create-organization-profile" },
      { label: "Post a Job", path: "/GuideDetail?slug=post-job-opening" },
      { label: "Find Vendors", path: "/GuideDetail?slug=find-vendors-directory" },
      { label: "Networking Guide", path: "/GuideDetail?slug=networking-guide" },
    ]
  }
];

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [isAuth, setIsAuth] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const searchRef = useRef(null);

  useEffect(() => {
    (async () => {
      setIsCheckingAuth(true);
      const authenticated = await base44.auth.isAuthenticated();
      setIsAuth(authenticated);
      if (authenticated) {
        const me = await base44.auth.me();
        setUser(me);
        // Gate: check if user has an approved MemberProfile
        const PUBLIC_PAGES = [
          "Home", "About", "Directory", "DirectoryConsultants", "DirectoryCampaigns", "DirectoryNonprofits",
          "Jobs", "Events", "Posts", "PostDetail", "EventDetail", "JobDetail", 
          "GuideDetail", "Join", "People", "MemberProfileView", "OrgProfile", 
          "ProgramIdea", "ProgramRootsCamp", "ProgramCareerFairs", "ProgramMPX", 
          "Help", "TeamPage", "HonoraryCouncil", "RateSheet", "Contact", 
          "WhyListYourOrg", "ConsultantCompare", "Apply", "PendingApproval",
          "ThoughtLeadership", "ThoughtLeadershipDetail",
          "DigitalMarketplace", "DigitalResourceDetail",
          "Awards", "AwardWinners", "AwardNominate", "AwardVote", "WinnersGallery"
        ];
        if (!PUBLIC_PAGES.includes(currentPageName) && me.role !== 'admin') {
          // Check for bypass code in localStorage
          const bypassCode = localStorage.getItem("gainpower_bypass_code");
          if (!bypassCode) {
            const profiles = await base44.entities.MemberProfile.filter({ user_email: me.email });
            const profile = profiles[0];
            
            if (!profile && currentPageName !== "Apply") {
              navigate("/Apply");
              setIsCheckingAuth(false);
              return;
            } else if (profile && profile.status === "pending_approval" && currentPageName !== "PendingApproval") {
              navigate("/PendingApproval");
              setIsCheckingAuth(false);
              return;
            }
          }
        }
      } else {
        const PUBLIC_PAGES = [
          "Home", "About", "Directory", "DirectoryConsultants", "DirectoryCampaigns", "DirectoryNonprofits",
          "Jobs", "Events", "Posts", "PostDetail", "EventDetail", "JobDetail", 
          "GuideDetail", "Join", "People", "MemberProfileView", "OrgProfile", 
          "ProgramIdea", "ProgramRootsCamp", "ProgramCareerFairs", "ProgramMPX", 
          "Help", "TeamPage", "HonoraryCouncil", "RateSheet", "Contact", 
          "WhyListYourOrg", "ConsultantCompare", "Apply", "PendingApproval",
          "ThoughtLeadership", "ThoughtLeadershipDetail",
          "DigitalMarketplace", "DigitalResourceDetail",
          "Awards", "AwardWinners", "AwardNominate", "AwardVote", "WinnersGallery"
        ];
        if (!PUBLIC_PAGES.includes(currentPageName)) {
          base44.auth.redirectToLogin(window.location.href);
          return; // Stop checking/rendering
        }
      }
      setIsCheckingAuth(false);
    })();
  }, [currentPageName]);

  useEffect(() => {
    if (searchOpen && searchRef.current) searchRef.current.focus();
  }, [searchOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(createPageUrl("Directory") + `?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const isAdmin = user?.role === "admin";

  return (
    <div className="min-h-screen bg-white text-black font-sans">
      <PageMeta title={currentPageName} />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        :root {
          --accent-cyan: #12ccf7;
          --accent-lime: #bffa30;
          --accent-pink: #eb00b0;
          --accent-mint: #48f1d0;
          --accent-blue: #144fd9;
          --accent-lilac: #ffaffc;
          --accent-green: #00bf63;
        }
        body { font-family: 'Poppins', sans-serif; }
        * { font-family: 'Poppins', sans-serif; }
      `}</style>

      {/* Top Bar */}
      <header className="sticky top-0 z-50 bg-white border-b border-black/10">
        <div className="bg-yellow-400 text-black px-4 py-2 text-center text-xs font-semibold tracking-wide">
          ⚠️ BETA VERSION: This site is currently in beta. It contains bugs, test data, and AI-generated content that should not be treated as real.
          <Link to="/SubmitFeedback" className="ml-2 underline hover:text-black/70">Report a bug or share feedback.</Link>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to={createPageUrl("Home")} className="flex items-center gap-2 shrink-0">
              <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/71164d9b0_BlackSquarebackgroundFisticonforbase55.png" alt="GAIN Power icon" className="w-9 h-9 rounded-lg object-cover" />
              <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/9e6021ce4_BlackOfficial2023GAINPowerLogowide2500x500px.png" alt="GAIN Power" className="h-7 w-auto hidden sm:block" />
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map((item) =>
                item.children ? (
                  <DropdownMenu key={item.label}>
                    <DropdownMenuTrigger asChild>
                      <button className="px-3 py-2 text-sm font-medium text-black/70 hover:text-black flex items-center gap-1 transition-colors">
                        {item.label}
                        <ChevronDown className="w-3 h-3" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="min-w-[180px]">
                      {item.children.map((child) => (
                        <DropdownMenuItem key={child.label} asChild>
                          <Link to={child.path || createPageUrl(child.page)} className="cursor-pointer">
                            {child.label}
                          </Link>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Link
                    key={item.page}
                    to={createPageUrl(item.page)}
                    className={`px-3 py-2 text-sm font-medium transition-colors ${
                      item.label === "Join"
                        ? "bg-black text-white rounded-full px-5 hover:bg-black/80"
                        : "text-black/70 hover:text-black"
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              )}
            </nav>

            {/* Right Side */}
            <div className="flex items-center gap-2">
              <Link to={createPageUrl("JobProducts")} className="hidden md:block mr-2">
                <Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-5 h-8 text-xs font-bold uppercase tracking-wider">
                  Post a Job
                </Button>
              </Link>
              {isAuth && <NotificationBell user={user} />}
              {isAuth && <MessageNotificationBell user={user} />}
              {isAuth && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-black/5 transition-colors text-sm font-medium">
                      <User className="w-4 h-4" />
                      <ChevronDown className="w-3 h-3 opacity-50" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="min-w-[180px]">
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("UserDashboard")} className="cursor-pointer flex items-center gap-2">
                        <User className="w-4 h-4" /> My Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/CandidateProfile" className="cursor-pointer flex items-center gap-2">
                        <User className="w-4 h-4" /> My Profile & Bookmarks
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/MySessions" className="cursor-pointer flex items-center gap-2">
                        <Calendar className="w-4 h-4" /> My Sessions & Advising
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/MyConnections" className="cursor-pointer flex items-center gap-2">
                        <Users className="w-4 h-4" /> My Network
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/MembershipManagement" className="cursor-pointer flex items-center gap-2">
                        <Crown className="w-4 h-4" /> Membership
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/MyDigitalProducts" className="cursor-pointer flex items-center gap-2">
                        <BookOpen className="w-4 h-4" /> My Digital Products
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/MyTickets" className="cursor-pointer flex items-center gap-2">
                        <Ticket className="w-4 h-4" /> My Tickets
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/Referral" className="cursor-pointer flex items-center gap-2">
                        <Share2 className="w-4 h-4" /> Refer & Earn
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/UserSettings" className="cursor-pointer flex items-center gap-2">
                        <Settings className="w-4 h-4" /> Settings
                      </Link>
                    </DropdownMenuItem>
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to={createPageUrl("AdminDashboard")} className="cursor-pointer flex items-center gap-2">
                          <Settings className="w-4 h-4" /> Admin
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to="/AdminAccessCodes" className="cursor-pointer flex items-center gap-2">
                          <Key className="w-4 h-4" /> Access Control
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to="/AdminApplications" className="cursor-pointer flex items-center gap-2">
                          <FileText className="w-4 h-4" /> Applications
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to="/AdminMembers" className="cursor-pointer flex items-center gap-2">
                          <Users className="w-4 h-4" /> Member CRM
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to="/AdminBadges" className="cursor-pointer flex items-center gap-2">
                          <Award className="w-4 h-4" /> Badges Admin
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to="/AdminDomainAllowlist" className="cursor-pointer flex items-center gap-2">
                          <Globe className="w-4 h-4" /> Domain Allowlist
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to="/AdminSpamLog" className="cursor-pointer flex items-center gap-2">
                          <Shield className="w-4 h-4" /> Spam Log
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to="/AdminOrgs" className="cursor-pointer flex items-center gap-2">
                          <Building2 className="w-4 h-4" /> Org CRM
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to="/AdminEcosystemGaps" className="cursor-pointer flex items-center gap-2">
                          <BarChart2 className="w-4 h-4" /> Ecosystem Gaps
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to="/AdminPolls" className="cursor-pointer flex items-center gap-2">
                          <BarChart2 className="w-4 h-4" /> Polls
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to="/AdminFeedback" className="cursor-pointer flex items-center gap-2">
                          <MessageSquarePlus className="w-4 h-4" /> Feedback
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to="/AdminDigitalResources" className="cursor-pointer flex items-center gap-2">
                          <BookOpen className="w-4 h-4" /> Admin Marketplace
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to="/AdminAds" className="cursor-pointer flex items-center gap-2">
                          <Star className="w-4 h-4" /> Advertisements
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to="/AdminBadges" className="cursor-pointer flex items-center gap-2">
                          <Award className="w-4 h-4" /> Badges
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to="/AdminAdvisors" className="cursor-pointer flex items-center gap-2">
                          <Users className="w-4 h-4" /> Advisors & Moderation
                        </Link>
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => base44.auth.logout()} className="cursor-pointer flex items-center gap-2 text-red-500">
                      <LogOut className="w-4 h-4" /> Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 rounded-full hover:bg-black/5 transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-full hover:bg-black/5 transition-colors"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-black/10 bg-white">
            <div className="p-4 border-b border-black/10">
              <Link to={createPageUrl("JobProducts")} onClick={() => setMobileOpen(false)}>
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
                      <Link
                        key={child.label}
                        to={child.path || createPageUrl(child.page)}
                        onClick={() => setMobileOpen(false)}
                        className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <Link
                    key={item.page}
                    to={createPageUrl(item.page)}
                    onClick={() => setMobileOpen(false)}
                    className="block px-3 py-2 text-sm font-medium text-black/70 hover:text-black hover:bg-black/5 rounded-lg"
                  >
                    {item.label}
                  </Link>
                )
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main>
        {isCheckingAuth && currentPageName !== "Home" ? (
          <div className="flex items-center justify-center min-h-[50vh]">
            <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin"></div>
          </div>
        ) : (
          children
        )}
      </main>

      <AIChatWidget />
      <FeedbackWidget />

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
                <Link to={createPageUrl("Directory")} className="block text-sm text-white/50 hover:text-white">Directory</Link>
                <Link to={createPageUrl("Jobs")} className="block text-sm text-white/50 hover:text-white">Jobs</Link>
                <Link to={createPageUrl("Events")} className="block text-sm text-white/50 hover:text-white">Events</Link>
                <Link to={createPageUrl("Posts")} className="block text-sm text-white/50 hover:text-white">Posts</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Programs</h4>
              <div className="space-y-2">
                <Link to="/Programs/PowerfulIDEA" className="block text-sm text-white/50 hover:text-white">Powerful IDEA Awards</Link>
                <Link to="/Programs/RootsCamp" className="block text-sm text-white/50 hover:text-white">RootsCamp</Link>
                <Link to={createPageUrl("ProgramCareerFairs")} className="block text-sm text-white/50 hover:text-white">Career Fairs</Link>
                <Link to={createPageUrl("ProgramMPX")} className="block text-sm text-white/50 hover:text-white">Employer Services</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Help & Resources</h4>
              <div className="space-y-2">
                <Link to={createPageUrl("GuideDetail") + "?slug=create-member-profile"} className="block text-sm text-white/50 hover:text-white">Create Your Profile</Link>
                <Link to={createPageUrl("GuideDetail") + "?slug=create-organization-profile"} className="block text-sm text-white/50 hover:text-white">Create an Organization</Link>
                <Link to={createPageUrl("GuideDetail") + "?slug=post-job-opening"} className="block text-sm text-white/50 hover:text-white">Post a Job</Link>
                <Link to={createPageUrl("GuideDetail") + "?slug=find-vendors-directory"} className="block text-sm text-white/50 hover:text-white">Find Vendors</Link>
                <Link to={createPageUrl("GuideDetail") + "?slug=networking-guide"} className="block text-sm text-white/50 hover:text-white">Networking Guide</Link>
                <Link to="/SubmitFeedback" className="block text-sm text-[#bffa30] hover:text-white mt-2">Report a Bug / Feedback</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Organization</h4>
              <div className="space-y-2">
                <Link to={createPageUrl("About")} className="block text-sm text-white/50 hover:text-white">About</Link>
                <Link to={createPageUrl("WhyListYourOrg")} className="block text-sm text-white/50 hover:text-white">Why List Your Org</Link>
                <Link to={createPageUrl("Contact")} className="block text-sm text-white/50 hover:text-white">Contact</Link>
                <Link to={createPageUrl("RateSheet")} className="block text-sm text-white/50 hover:text-white">Rate Sheet</Link>
                <Link to={createPageUrl("Join")} className="block text-sm text-white/50 hover:text-white">Join / Donate</Link>
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs text-white/30">© 2026 GAINPower. All rights reserved.</p>
            <div className="flex gap-6">
              <Link to={createPageUrl("About")} className="text-xs text-white/30 hover:text-white/60">Terms</Link>
              <Link to={createPageUrl("About")} className="text-xs text-white/30 hover:text-white/60">Privacy</Link>
              <Link to="/CookiePolicy" className="text-xs text-white/30 hover:text-white/60">Cookie Policy</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}