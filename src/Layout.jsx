import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import MessageNotificationBell from "@/components/messages/MessageNotificationBell";
import ThemeToggle from "@/components/shared/ThemeToggle";
import AIChatWidget from "@/components/shared/AIChatWidget";
import FeedbackWidget from "@/components/shared/FeedbackWidget";
import WelcomeVideoModal from "@/components/shared/WelcomeVideoModal";
import QuickAccessBar from "@/components/shared/QuickAccessBar";
import NotificationBell from "@/components/shared/NotificationBell";
import GlobalSearch from "@/components/search/GlobalSearch";
import MobileBottomNav from "@/components/shared/MobileBottomNav";
import PageMeta from "@/components/shared/PageMeta";
import {
  Search, Menu, X, ChevronDown, User, Building2, Bookmark,
  Settings, LogOut, Briefcase, Calendar, FileText, Users, Heart,
  Globe, Award, Mic, Monitor, Gift, BookOpen, Crown, BarChart2, Ticket, MessageSquarePlus, Key, Share2, Star, Shield, Target, Newspaper, FolderOpen, Mail, Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
  DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuPortal,
  DropdownMenuSubContent, DropdownMenuLabel
} from "@/components/ui/dropdown-menu";

import { Grid } from "lucide-react";

const NAV_ITEMS = [
  { label: "Careers", children: [
    { label: "Career Hub", path: "/CareersHub" },
    { label: "Find Jobs", path: "/Jobs" },
    { label: "AI Career Agent", path: "/CareerAgent" },
    { label: "Interview Simulator", path: "/InterviewSimulator" },
    { label: "Salary Benchmarking", path: "/SalaryBenchmarking" },
    { label: "AI Resume Review", path: "/ResumeReview" },
    { label: "Career Path", path: "/CareerPath" }
  ]},
  { label: "Consultants", children: [
    { label: "Consultant Hub", path: "/ConsultantsHub" },
    { label: "Browse Consultants & Vendors", path: "/DirectoryConsultants" },
    { label: "Browse Services", path: "/ServicesHub" },
    { label: "Sell on GAIN", path: "/GigCreate" },
    { label: "My Orders", path: "/MyGigOrders" },
    { label: "Manage Gigs", path: "/GigManage" }
  ]},
  { label: "Organizations", children: [
    { label: "Organization Hub", path: "/OrgsHub" },
    { label: "Nonprofits, PACs & Party Committees", path: "/DirectoryNonprofits" },
    { label: "Candidate Campaigns", path: "/DirectoryCampaigns" },
    { label: "Why List Your Org", path: "/WhyListYourOrg" }
  ]},
  { label: "Community", children: [
    { label: "Community Hub", path: "/CommunityHub" },
    { label: "Activity Feed", path: "/ActivityFeed" },
    { label: "People", path: "/People" },
    { label: "Advisors", path: "/People?tab=advisors" },
    { label: "Events", path: "/Events" },
    { label: "Ecosystem Map", path: "/EcosystemMap" }
  ]},
  { label: "Learning", children: [
    { label: "Thought Leadership", path: "/ThoughtLeadership" },
    { label: "Video Hub & Masterclasses", path: "/VideoHub" },
    { label: "Trainings", path: "/LearningDashboard" },
    { label: "Resources Hub", path: "/Resources" }
  ]},
  { label: "Newsletters", children: [
    { label: "Democracy Activists News", path: "/DemocracyActivistsNews" },
    { label: "GAIN Power newsletter", path: "https://gainpower.substack.com" },
    { label: "JobsThatAreLeft", path: "https://www.jobsthatareleft.org" },
    { label: "RootsCamp", path: "https://www.rootscamp.com" },
    { label: "ConsultantClass", path: "https://consultantclass.substack.com" },
    { label: "Democracy University", path: "https://democracyuniversity.substack.com" }
  ]},
  { label: "About", children: [
    { label: "Our Story", path: "/our-story" },
    { label: "About GAIN Power", path: "/About" },
    { label: "Roadmap & Feature Requests", path: "/Roadmap" },
    { label: "Help Center", path: "/Help" },
    { label: "Contact Us", path: "/Contact" },
    { label: "Pitch Deck", path: "/deck" }
  ]}
];

export default function Layout({ children, currentPageName }) {
  const { user, isAuthenticated: isAuth } = useAuth();
  const [isCheckingProfile, setIsCheckingProfile] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const searchRef = useRef(null);

  const PUBLIC_PAGES = [
    "Home", "About", "Directory", "DirectoryConsultants", "DirectoryCampaigns", "DirectoryNonprofits",
    "Jobs", "Events", "Posts", "PostDetail", "EventDetail", "JobDetail", 
    "GuideDetail", "Join", "People", "MemberProfileView", "OrgProfile", 
    "ProgramIdea", "ProgramRootsCamp", "ProgramCareerFairs", "ProgramMPX", 
    "Help", "TeamPage", "HonoraryCouncil", "RateSheet", "Contact", 
    "WhyListYourOrg", "ConsultantCompare", "Apply", "PendingApproval",
    "ThoughtLeadership", "ThoughtLeadershipDetail",
    "DigitalMarketplace", "DigitalResourceDetail", "ResumeReview",
    "Awards", "AwardWinners", "AwardNominate", "AwardVote", "WinnersGallery", "Deck",
    "VideoHub", "ProgressiveNewsletters", "EcosystemMap", "DemocracyActivistsNews", "CookiePolicy", "Pricing", "Waitlist", "OurStory",
    "GigMarketplace", "GigDetail", "GigCreate", "GigManage", "MyGigOrders", "ServicesHub",
    "CareersHub", "ConsultantsHub", "OrgsHub", "CommunityHub", "Roadmap"
  ];

  useEffect(() => {
    // Not authenticated — redirect if on a protected page
    if (!isAuth || !user) {
      if (!isAuth && !PUBLIC_PAGES.includes(currentPageName)) {
        base44.auth.redirectToLogin(window.location.href);
        return;
      }
      setIsCheckingProfile(false);
      return;
    }

    // Authenticated — skip profile gate for admins and public pages
    if (user.role === 'admin' || PUBLIC_PAGES.includes(currentPageName)) {
      setIsCheckingProfile(false);
      return;
    }

    // Check for bypass code
    const bypassCode = localStorage.getItem("gainpower_bypass_code");
    if (bypassCode) {
      setIsCheckingProfile(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const profiles = await base44.entities.MemberProfile.filter({ user_email: user.email }, null, 1);
        const profile = profiles[0];
        if (cancelled) return;
        if (!profile && currentPageName !== "Apply") {
          navigate("/Apply");
        } else if (profile && profile.status === "pending_approval" && currentPageName !== "PendingApproval") {
          navigate("/PendingApproval");
        }
      } catch (e) {
        // ignore profile check errors
      }
      if (!cancelled) setIsCheckingProfile(false);
    })();

    return () => { cancelled = true; };
  }, [currentPageName, isAuth, user, navigate]);

  useEffect(() => {
    if (searchOpen && searchRef.current) searchRef.current.focus();
  }, [searchOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/Directory?q=${encodeURIComponent(searchQuery.trim())}`);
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
          ⚠️ BETA VERSION: This site is currently in beta. It contains bugs, test data, and AI-generated content that should not be treated as real. Most profiles are synthetic for testing.
          <Link to="/SubmitFeedback" className="ml-2 underline hover:text-black/70">Report a bug or share feedback.</Link>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/71164d9b0_BlackSquarebackgroundFisticonforbase55.png" alt="GAIN Power icon" className="w-9 h-9 rounded-lg object-cover" />
              <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/9e6021ce4_BlackOfficial2023GAINPowerLogowide2500x500px.png" alt="GAIN Power" className="h-7 w-auto hidden sm:block" />
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map((item) =>
                item.children ? (
                  <DropdownMenu key={item.label}>
                    <DropdownMenuTrigger asChild>
                      <button className="px-3 py-2 text-sm font-medium flex items-center gap-1 transition-all duration-200 rounded-lg text-black/70 hover:bg-[#bffa30] hover:text-black hover:shadow-sm data-[state=open]:bg-[#bffa30] data-[state=open]:text-black">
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
              {isAuth && (
                <div className="flex items-center gap-1">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="px-3 py-2 text-sm font-medium text-black/70 hover:text-black flex items-center gap-1 transition-colors">
                        For Individuals <ChevronDown className="w-3 h-3" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-[700px] p-0 overflow-hidden bg-white shadow-xl rounded-xl border border-black/10">
                      <div className="flex">
                        <div className="w-[35%] bg-slate-900 relative">
                          <img src="https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?q=80&amp;w=600&amp;auto=format&amp;fit=crop" className="absolute inset-0 w-full h-full object-cover opacity-40 grayscale" />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#12ccf7]/90 via-black/40 to-transparent" />
                          <div className="relative p-6 h-full flex flex-col justify-end">
                            <h3 className="text-white font-black text-xl leading-tight uppercase">Build Your Power</h3>
                            <p className="text-white/90 font-medium text-xs mt-2">Connect with the progressive leaders shaping our future.</p>
                          </div>
                        </div>
                        <div className="w-[65%] p-6 grid grid-cols-2 gap-6">
                          <div>
                            <h3 className="font-bold text-xs uppercase tracking-wider text-black/40 mb-4">Your Organizer Hub</h3>
                            <div className="space-y-4">
                              <Link to="/CandidateProfile" className="flex items-start gap-3 group">
                                <div className="p-2 bg-[#12ccf7]/10 text-[#12ccf7] rounded-lg group-hover:bg-[#12ccf7]/20 transition-colors">
                                  <User className="w-4 h-4" />
                                </div>
                                <div>
                                  <h4 className="text-sm font-semibold text-black group-hover:text-[#12ccf7] transition-colors">Update Profile</h4>
                                  <p className="text-[10px] text-black/50 leading-tight mt-0.5">Manage your political resume</p>
                                </div>
                              </Link>
                              
                              <Link to="/MyConnections" className="flex items-start gap-3 group">
                                <div className="p-2 bg-[#bffa30]/20 text-[#8ec800] rounded-lg group-hover:bg-[#bffa30]/40 transition-colors">
                                  <Users className="w-4 h-4" />
                                </div>
                                <div>
                                  <h4 className="text-sm font-semibold text-black group-hover:text-[#8ec800] transition-colors">My Allies</h4>
                                  <p className="text-[10px] text-black/50 leading-tight mt-0.5">View connections &amp; messages</p>
                                </div>
                              </Link>

                              <Link to="/MySessions" className="flex items-start gap-3 group">
                                <div className="p-2 bg-[#eb00b0]/10 text-[#eb00b0] rounded-lg group-hover:bg-[#eb00b0]/20 transition-colors">
                                  <Calendar className="w-4 h-4" />
                                </div>
                                <div>
                                  <h4 className="text-sm font-semibold text-black group-hover:text-[#eb00b0] transition-colors">Coaching</h4>
                                  <p className="text-[10px] text-black/50 leading-tight mt-0.5">Manage career advising sessions</p>
                                </div>
                              </Link>
                            </div>
                          </div>

                          <div>
                            <h3 className="font-bold text-xs uppercase tracking-wider text-black/40 mb-4">Take Action</h3>
                            <div className="space-y-4">
                              <Link to="/Jobs" className="block group">
                                <h4 className="text-sm font-semibold text-black group-hover:text-[#144fd9] transition-colors">Find a Campaign</h4>
                                <p className="text-[10px] text-black/50 leading-tight mt-0.5">Search progressive roles</p>
                              </Link>
                              

                              
                              <Link to="/LearningDashboard" className="block group">
                                <h4 className="text-sm font-semibold text-black group-hover:text-[#144fd9] transition-colors">Level Up Skills</h4>
                                <p className="text-[10px] text-black/50 leading-tight mt-0.5">Browse available trainings</p>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="px-3 py-2 text-sm font-medium text-black/70 hover:text-black flex items-center gap-1 transition-colors">
                        For Organizations <ChevronDown className="w-3 h-3" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-[600px] p-6 bg-white shadow-xl rounded-xl border border-black/10">
                      <div className="grid grid-cols-2 gap-8">
                        <div>
                          <h3 className="font-bold text-sm text-black mb-4">Organization Tools</h3>
                          <div className="space-y-4">
                            <Link to="/DirectoryConsultants" className="flex items-start gap-3 group">
                              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100 transition-colors">
                                <Users className="w-4 h-4" />
                              </div>
                              <div>
                                <h4 className="text-sm font-semibold text-black group-hover:text-blue-600 transition-colors">Find Consultants</h4>
                                <p className="text-xs text-black/50">Search for vendors and talent</p>
                              </div>
                            </Link>
                            
                            <Link to="/OrgJobDashboard" className="flex items-start gap-3 group">
                              <div className="p-2 bg-green-50 text-green-600 rounded-lg group-hover:bg-green-100 transition-colors">
                                <Briefcase className="w-4 h-4" />
                              </div>
                              <div>
                                <h4 className="text-sm font-semibold text-black group-hover:text-green-600 transition-colors">Employer Dashboard</h4>
                                <p className="text-xs text-black/50">Manage jobs and candidates</p>
                              </div>
                            </Link>

                            <Link to="/ProcurementProjects" className="flex items-start gap-3 group">
                              <div className="p-2 bg-amber-50 text-amber-600 rounded-lg group-hover:bg-amber-100 transition-colors">
                                <FolderOpen className="w-4 h-4" />
                              </div>
                              <div>
                                <h4 className="text-sm font-semibold text-black group-hover:text-amber-600 transition-colors">Procurement Projects</h4>
                                <p className="text-xs text-black/50">Manage RFPs &amp; consultants</p>
                              </div>
                            </Link>

                            <Link to="/OrgDashboard" className="flex items-start gap-3 group">
                              <div className="p-2 bg-purple-50 text-purple-600 rounded-lg group-hover:bg-purple-100 transition-colors">
                                <Building2 className="w-4 h-4" />
                              </div>
                              <div>
                                <h4 className="text-sm font-semibold text-black group-hover:text-purple-600 transition-colors">Manage Organization</h4>
                                <p className="text-xs text-black/50">Update profile and settings</p>
                              </div>
                            </Link>
                          </div>
                        </div>

                        <div className="border-l border-black/5 pl-8">
                          <h3 className="font-bold text-sm text-black mb-4">Explore more for organizations</h3>
                          <div className="space-y-4">
                            <Link to="/JobProducts" className="block group">
                              <h4 className="text-sm font-semibold text-black group-hover:text-blue-600 transition-colors">Post a Job</h4>
                              <p className="text-xs text-black/50">Find top progressive candidates</p>
                            </Link>
                            
                            <Link to="/RateSheet" className="block group">
                              <h4 className="text-sm font-semibold text-black group-hover:text-blue-600 transition-colors">Pricing &amp; Plans</h4>
                              <p className="text-xs text-black/50">View packages for hiring and visibility</p>
                            </Link>
                            
                            <Link to="/SubmitSpotlight" className="block group">
                              <h4 className="text-sm font-semibold text-black group-hover:text-blue-600 transition-colors">Get Featured</h4>
                              <p className="text-xs text-black/50">Amplify your organization's reach</p>
                            </Link>

                            <Link to="/WhyListYourOrg" className="block group">
                              <h4 className="text-sm font-semibold text-black group-hover:text-blue-600 transition-colors">Why Join GAIN?</h4>
                              <p className="text-xs text-black/50">Learn about the benefits of our network</p>
                            </Link>

                            <div className="pt-4 border-t border-black/5">
                              <Link to="/Apply?intent=org" className="text-sm font-semibold text-black hover:text-blue-600 flex items-center gap-1">
                                Create an Organization Page <span className="text-lg leading-none">+</span>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
            </nav>

            {/* Right Side */}
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link to="/Join" className="hidden lg:flex items-center justify-center px-5 py-2 bg-[#12ccf7] text-black text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#12ccf7]/90 transition-colors">
                Join
              </Link>
              <Link to="/Join" className="hidden lg:flex items-center justify-center px-5 py-2 bg-[#bffa30] text-black text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#bffa30]/90 transition-colors mr-2">
                Donate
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
                  <DropdownMenuContent align="end" className="w-[750px] p-0 overflow-hidden bg-white shadow-xl rounded-xl border border-black/10">
                    <div className="flex">
                      <div className="w-[30%] bg-slate-900 relative hidden sm:block">
                        <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&amp;w=600&amp;auto=format&amp;fit=crop" className="absolute inset-0 w-full h-full object-cover opacity-40 grayscale" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#eb00b0]/90 via-black/40 to-transparent" />
                        <div className="relative p-6 h-full flex flex-col justify-end">
                          <h3 className="text-white font-black text-xl leading-tight uppercase">Your Workspace</h3>
                          <p className="text-white/90 font-medium text-xs mt-2">Manage your profile, network, and settings.</p>
                        </div>
                      </div>
                      <div className="w-full sm:w-[70%] p-6 grid grid-cols-2 gap-6">
                        <div>
                          <h3 className="font-bold text-xs uppercase tracking-wider text-black/40 mb-4">My Account</h3>
                        <div className="space-y-4">
                          <Link to="/UserDashboard" className="flex items-start gap-3 group">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100 transition-colors">
                              <User className="w-4 h-4" />
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-black group-hover:text-blue-600 transition-colors">My Dashboard</h4>
                              <p className="text-xs text-black/50">Overview of your activity</p>
                            </div>
                          </Link>
                          
                          <Link to="/CandidateProfile" className="flex items-start gap-3 group">
                            <div className="p-2 bg-green-50 text-green-600 rounded-lg group-hover:bg-green-100 transition-colors">
                              <Bookmark className="w-4 h-4" />
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-black group-hover:text-green-600 transition-colors">Profile &amp; Bookmarks</h4>
                              <p className="text-xs text-black/50">Manage your saved items</p>
                            </div>
                          </Link>

                          <Link to="/MyConnections" className="flex items-start gap-3 group">
                            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg group-hover:bg-amber-100 transition-colors">
                              <Users className="w-4 h-4" />
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-black group-hover:text-amber-600 transition-colors">My Network</h4>
                              <p className="text-xs text-black/50">View your connections</p>
                            </div>
                          </Link>

                          <Link to="/MySessions" className="flex items-start gap-3 group">
                            <div className="p-2 bg-purple-50 text-purple-600 rounded-lg group-hover:bg-purple-100 transition-colors">
                              <Calendar className="w-4 h-4" />
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-black group-hover:text-purple-600 transition-colors">Sessions &amp; Advising</h4>
                              <p className="text-xs text-black/50">Manage your career advising</p>
                            </div>
                          </Link>
                          
                          <Link to="/MyDigitalProducts" className="flex items-start gap-3 group">
                            <div className="p-2 bg-pink-50 text-pink-600 rounded-lg group-hover:bg-pink-100 transition-colors">
                              <BookOpen className="w-4 h-4" />
                            </div>
                            <div>
                              <h4 className="text-sm font-semibold text-black group-hover:text-pink-600 transition-colors">Tools &amp; Resources</h4>
                              <p className="text-xs text-black/50">Your digital products</p>
                            </div>
                          </Link>
                        </div>
                      </div>

                      <div className="border-l border-black/5 pl-6">
                        <h3 className="font-bold text-xs uppercase tracking-wider text-black/40 mb-4">Settings &amp; More</h3>
                        <div className="space-y-4">
                          <Link to="/MembershipManagement" className="block group">
                            <h4 className="text-sm font-semibold text-black group-hover:text-blue-600 transition-colors flex items-center gap-2"><Crown className="w-4 h-4" /> Membership</h4>
                          </Link>
                          
                          <Link to="/MyTickets" className="block group">
                            <h4 className="text-sm font-semibold text-black group-hover:text-blue-600 transition-colors flex items-center gap-2"><Ticket className="w-4 h-4" /> My Tickets</h4>
                          </Link>
                          
                          <Link to="/Referral" className="block group">
                            <h4 className="text-sm font-semibold text-black group-hover:text-blue-600 transition-colors flex items-center gap-2"><Share2 className="w-4 h-4" /> Refer &amp; Earn</h4>
                          </Link>

                          <Link to="/UserSettings" className="block group">
                            <h4 className="text-sm font-semibold text-black group-hover:text-blue-600 transition-colors flex items-center gap-2"><Settings className="w-4 h-4" /> Settings</h4>
                          </Link>

                          {isAdmin && (
                            <div className="pt-4 border-t border-black/5 mt-4">
                              <h3 className="font-bold text-sm text-black mb-4 flex items-center gap-2"><Shield className="w-4 h-4" /> Admin Center</h3>
                              <div className="space-y-3">
                                <Link to="/AdminDashboard" className="block text-sm text-black/70 hover:text-blue-600 transition-colors">Admin Dashboard</Link>
                                
                                <DropdownMenuSub>
                                  <DropdownMenuSubTrigger className="text-sm text-black/70 hover:text-blue-600 transition-colors py-0 px-0 h-auto cursor-pointer focus:bg-transparent data-[state=open]:bg-transparent">
                                    CRM &amp; Users
                                  </DropdownMenuSubTrigger>
                                  <DropdownMenuPortal>
                                    <DropdownMenuSubContent>
                                      <DropdownMenuItem asChild><Link to="/AdminOrgEnricher" className="cursor-pointer text-purple-600 font-bold bg-purple-50"><Sparkles className="w-4 h-4 mr-2" /> AI Org Builder</Link></DropdownMenuItem>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem asChild><Link to="/AdminMembers" className="cursor-pointer">Member CRM</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/AdminOrgs" className="cursor-pointer">Org CRM</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/AdminApplications" className="cursor-pointer">Applications</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/AdminAdvisors" className="cursor-pointer">Advisors &amp; Moderation</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/RecruiterDashboard" className="cursor-pointer">Recruiter Jobs Feed</Link></DropdownMenuItem>
                                    </DropdownMenuSubContent>
                                  </DropdownMenuPortal>
                                </DropdownMenuSub>

                                <DropdownMenuSub>
                                  <DropdownMenuSubTrigger className="text-sm text-black/70 hover:text-blue-600 transition-colors py-0 px-0 h-auto cursor-pointer focus:bg-transparent data-[state=open]:bg-transparent">
                                    Content &amp; Site
                                  </DropdownMenuSubTrigger>
                                  <DropdownMenuPortal>
                                    <DropdownMenuSubContent>
                                      <DropdownMenuItem asChild><Link to="/LinkedInAgent" className="cursor-pointer text-blue-600 font-bold bg-blue-50">LinkedIn Auto-Poster</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/AdminHomepage" className="cursor-pointer">Front Page Curation</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/AdminDigitalResources" className="cursor-pointer">Tools &amp; Resources</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/AdminContentTemplates" className="cursor-pointer">Content Templates</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/AdminAds" className="cursor-pointer">Advertisements</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/AdminBadges" className="cursor-pointer">Badges</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/AdminPolls" className="cursor-pointer">Polls</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/AdminEmailTemplates" className="cursor-pointer">Email Templates</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/AdminEcosystemGaps" className="cursor-pointer">Ecosystem Gaps</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/AdminProfileCompleteness" className="cursor-pointer">Member Profile Completeness</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/AdminOrgCompleteness" className="cursor-pointer">Org Profile Completeness</Link></DropdownMenuItem>
                                    </DropdownMenuSubContent>
                                  </DropdownMenuPortal>
                                </DropdownMenuSub>

                                <DropdownMenuSub>
                                  <DropdownMenuSubTrigger className="text-sm text-black/70 hover:text-blue-600 transition-colors py-0 px-0 h-auto cursor-pointer focus:bg-transparent data-[state=open]:bg-transparent">
                                    System &amp; Security
                                  </DropdownMenuSubTrigger>
                                  <DropdownMenuPortal>
                                    <DropdownMenuSubContent>
                                      <DropdownMenuItem asChild><Link to="/AdminAccessCodes" className="cursor-pointer">Access Control</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/AdminDomainAllowlist" className="cursor-pointer">Domain Allowlist</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/AdminSpamLog" className="cursor-pointer">Spam Log</Link></DropdownMenuItem>
                                      <DropdownMenuItem asChild><Link to="/AdminFeedback" className="cursor-pointer">Feedback &amp; Reports</Link></DropdownMenuItem>
                                    </DropdownMenuSubContent>
                                  </DropdownMenuPortal>
                                </DropdownMenuSub>
                              </div>
                            </div>
                          )}

                          <div className="pt-4 border-t border-black/5">
                            <button onClick={() => base44.auth.logout()} className="text-sm font-semibold text-red-500 hover:text-red-600 flex items-center gap-1 transition-colors">
                              <LogOut className="w-4 h-4" /> Sign Out
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              <GlobalSearch />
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
              <Link to="/JobProducts" onClick={() => setMobileOpen(false)} className="block">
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

              {isAuth && (
                <>
                  <div className="pt-3 border-t border-black/5">
                    <p className="px-3 py-2 text-xs font-semibold text-black/40 uppercase tracking-wider">For Individuals</p>
                    <Link to="/CandidateProfile" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Update Profile</Link>
                    <Link to="/MyConnections" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">My Allies</Link>
                    <Link to="/MySessions" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Coaching</Link>
                    <Link to="/Jobs" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Find a Campaign</Link>
                    <Link to="/LearningDashboard" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Level Up Skills</Link>
                    <Link to="/ServicesHub" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Browse Services</Link>
                    <Link to="/GigCreate" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Sell on GAIN</Link>
                  </div>
                  <div>
                    <p className="px-3 py-2 text-xs font-semibold text-black/40 uppercase tracking-wider">For Organizations</p>
                    <Link to="/DirectoryConsultants" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Find Consultants</Link>
                    <Link to="/OrgJobDashboard" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Employer Dashboard</Link>
                    <Link to="/ProcurementProjects" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Procurement Projects</Link>
                    <Link to="/OrgDashboard" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Manage Organization</Link>
                    <Link to="/JobProducts" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Post a Job</Link>
                    <Link to="/RateSheet" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Pricing &amp; Plans</Link>
                    <Link to="/WhyListYourOrg" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Why Join GAIN?</Link>
                    <Link to="/Apply?intent=org" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Create an Organization Page</Link>
                  </div>
                  <div className="pt-3 border-t border-black/5">
                    <p className="px-3 py-2 text-xs font-semibold text-black/40 uppercase tracking-wider">My Account</p>
                    <Link to="/UserDashboard" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">My Dashboard</Link>
                    <Link to="/CandidateProfile" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Profile &amp; Bookmarks</Link>
                    <Link to="/MyConnections" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">My Network</Link>
                    <Link to="/MySessions" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Sessions &amp; Advising</Link>
                    <Link to="/MyDigitalProducts" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Tools &amp; Resources</Link>
                    <Link to="/MembershipManagement" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Membership</Link>
                    <Link to="/MyTickets" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">My Tickets</Link>
                    <Link to="/Referral" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Refer &amp; Earn</Link>
                    <Link to="/UserSettings" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-black/70 hover:text-black hover:bg-black/5 rounded-lg pl-6">Settings</Link>
                    {isAdmin && (
                      <Link to="/AdminDashboard" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm text-blue-600 font-semibold hover:bg-black/5 rounded-lg pl-6">Admin Dashboard</Link>
                    )}
                    <button onClick={() => base44.auth.logout()} className="block w-full text-left px-3 py-2 text-sm text-red-500 font-semibold hover:bg-black/5 rounded-lg pl-6">Sign Out</button>
                  </div>
                </>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="pb-14 lg:pb-0">
        {isCheckingProfile && currentPageName !== "Home" ? (
          <div className="flex items-center justify-center min-h-[50vh]">
            <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin"></div>
          </div>
        ) : (
          children
        )}
      </main>

      <AIChatWidget />
      <FeedbackWidget />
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
                <Link to="/DirectoryConsultants" className="block text-sm text-white/50 hover:text-white">Pages</Link>
                <Link to="/Jobs" className="block text-sm text-white/50 hover:text-white">Jobs</Link>
                <Link to="/Events" className="block text-sm text-white/50 hover:text-white">Events</Link>
                <Link to="/Posts" className="block text-sm text-white/50 hover:text-white">Posts</Link>
                <Link to="/ServicesHub" className="block text-sm text-white/50 hover:text-white">Services Marketplace</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Programs</h4>
              <div className="space-y-2">
                <Link to="/Programs/RootsCamp" className="block text-sm text-white/50 hover:text-white">RootsCamp</Link>
                <Link to="/ProgramCareerFairs" className="block text-sm text-white/50 hover:text-white">Career Fairs</Link>
                <Link to="/ProgramMPX" className="block text-sm text-white/50 hover:text-white">Employer Services</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Help &amp; Resources</h4>
              <div className="space-y-2">
                <Link to="/Apply" className="block text-sm text-white/50 hover:text-white">Create Your Profile</Link>
                <Link to="/Apply?intent=org" className="block text-sm text-white/50 hover:text-white">Create an Organization</Link>
                <Link to="/JobProducts" className="block text-sm text-white/50 hover:text-white">Post a Job</Link>
                <Link to="/DirectoryConsultants" className="block text-sm text-white/50 hover:text-white">Find Consultants</Link>
                <Link to="/People" className="block text-sm text-white/50 hover:text-white">Networking Guide</Link>
                <Link to="/SubmitFeedback" className="block text-sm text-[#bffa30] hover:text-white mt-2">Report a Bug / Feedback</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Organization</h4>
              <div className="space-y-2">
                <Link to="/About" className="block text-sm text-white/50 hover:text-white">About</Link>
                <Link to="/WhyListYourOrg" className="block text-sm text-white/50 hover:text-white">Why List Your Org</Link>
                <Link to="/Contact" className="block text-sm text-white/50 hover:text-white">Contact</Link>
                <Link to="/Pricing" className="block text-sm text-white/50 hover:text-white">Pricing</Link>
                <Link to="/RateSheet" className="block text-sm text-white/50 hover:text-white">Rate Sheet</Link>
                <Link to="/Join" className="block text-sm text-white/50 hover:text-white">Join / Donate</Link>
                <Link to="/FunderPlan2026" className="block text-sm text-white/50 hover:text-white">Prospectus (Private)</Link>
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs text-white/30">© 2026 GAINPower. All rights reserved.</p>
            <div className="flex gap-6">
              <Link to="/About" className="text-xs text-white/30 hover:text-white/60">Terms</Link>
              <Link to="/About" className="text-xs text-white/30 hover:text-white/60">Privacy</Link>
              <Link to="/CookiePolicy" className="text-xs text-white/30 hover:text-white/60">Cookie Policy</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}