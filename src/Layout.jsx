import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "./utils";
import { base44 } from "@/api/base44Client";
import {
  Search, Menu, X, ChevronDown, User, Building2, Bookmark,
  Settings, LogOut, Briefcase, Calendar, FileText, Users, Heart,
  Globe, Award, Mic, Monitor, Gift, BookOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

const NAV_ITEMS = [
  { label: "People", page: "People", icon: Users },
  {
    label: "Learning", icon: Award, children: [
      { label: "Resources", page: "Resources" },
      { label: "Thought Leadership", page: "ThoughtLeadership" },
      { label: "RootsCamp", page: "ProgramRootsCamp" },
      { label: "Events & Training", page: "Events" },
    ]
  },
  {
    label: "Programs", icon: Award, children: [
      { label: "Powerful IDEA Awards", page: "ProgramIdea" },
      { label: "RootsCamp", page: "ProgramRootsCamp" },
      { label: "Virtual Career Fairs", page: "ProgramCareerFairs" },
      { label: "Employer Services (MPX)", page: "ProgramMPX" },
    ]
  },
  { label: "Feed", page: "Feed", icon: Monitor },
  {
    label: "Directory", icon: Building2, children: [
      { label: "Consultants & Vendors", page: "DirectoryConsultants" },
      { label: "Campaigns", page: "DirectoryCampaigns" },
      { label: "Nonprofits & Advocacy", page: "DirectoryNonprofits" },
    ]
  },
  { label: "Jobs", page: "Jobs", icon: Briefcase },
  { label: "Events", page: "Events", icon: Calendar },
  {
    label: "About", icon: Users, children: [
      { label: "About GAIN", page: "About" },
      { label: "Our Team", page: "TeamPage" },
      { label: "Honorary Council", page: "HonoraryCouncil" },
      { label: "Contact", page: "Contact" },
    ]
  },
  { label: "Join", page: "Join", icon: Heart },
];

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [isAuth, setIsAuth] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const searchRef = useRef(null);

  useEffect(() => {
    (async () => {
      const authenticated = await base44.auth.isAuthenticated();
      setIsAuth(authenticated);
      if (authenticated) {
        const me = await base44.auth.me();
        setUser(me);
      }
    })();
  }, []);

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
                        <DropdownMenuItem key={child.page} asChild>
                          <Link to={createPageUrl(child.page)} className="cursor-pointer">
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
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 rounded-full hover:bg-black/5 transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>

              {isAuth ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-2 p-1.5 rounded-full hover:bg-black/5 transition-colors">
                      <div className="w-8 h-8 rounded-full bg-black/10 flex items-center justify-center text-sm font-medium">
                        {user?.full_name?.[0]?.toUpperCase() || "U"}
                      </div>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-3 py-2 border-b">
                      <p className="font-medium text-sm">{user?.full_name}</p>
                      <p className="text-xs text-black/50">{user?.email}</p>
                    </div>
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("UserDashboard")} className="cursor-pointer">
                        <User className="w-4 h-4 mr-2" /> My Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("MemberPerks")} className="cursor-pointer">
                        <Gift className="w-4 h-4 mr-2" /> Member Perks
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("MemberProfileEdit")} className="cursor-pointer">
                        <Users className="w-4 h-4 mr-2" /> My Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("OrgDashboard")} className="cursor-pointer">
                        <Building2 className="w-4 h-4 mr-2" /> My Organizations
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("VendorDashboard")} className="cursor-pointer">
                        <Briefcase className="w-4 h-4 mr-2" /> Vendor Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("UserDashboard") + "?tab=bookmarks"} className="cursor-pointer">
                        <Bookmark className="w-4 h-4 mr-2" /> Bookmarks
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to={createPageUrl("LearningDashboard")} className="cursor-pointer">
                        <BookOpen className="w-4 h-4 mr-2" /> Learning Dashboard
                      </Link>
                    </DropdownMenuItem>
                    {isAdmin && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link to={createPageUrl("AdminDashboard")} className="cursor-pointer">
                            <Settings className="w-4 h-4 mr-2" /> Admin Panel
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => base44.auth.logout()} className="cursor-pointer text-red-600">
                      <LogOut className="w-4 h-4 mr-2" /> Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => base44.auth.redirectToLogin()}>
                    Sign In
                  </Button>
                  <Link to={createPageUrl("Join")}>
                    <Button size="sm" className="bg-black text-white hover:bg-black/80 rounded-full px-4">
                      Join
                    </Button>
                  </Link>
                </div>
              )}

              {/* Mobile Menu */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-full hover:bg-black/5"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Search Overlay */}
        {searchOpen && (
          <div className="absolute inset-x-0 top-full bg-white border-b border-black/10 shadow-lg z-50">
            <form onSubmit={handleSearch} className="max-w-3xl mx-auto px-4 py-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-black/30" />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search organizations, jobs, events..."
                  className="w-full pl-12 pr-4 py-3 border border-black/10 rounded-full text-sm focus:outline-none focus:border-black/30"
                />
              </div>
            </form>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-black/10 bg-white">
            <nav className="px-4 py-4 space-y-1">
              {NAV_ITEMS.map((item) =>
                item.children ? (
                  <div key={item.label}>
                    <p className="px-3 py-2 text-xs font-semibold text-black/40 uppercase tracking-wider">{item.label}</p>
                    {item.children.map((child) => (
                      <Link
                        key={child.page}
                        to={createPageUrl(child.page)}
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
      <main>{children}</main>

      {/* Footer */}
      <footer className="border-t border-black/10 bg-black text-white mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png" alt="GAIN Power icon" className="w-9 h-9 rounded-lg object-cover" />
                <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/c0540f4fb_WhiteOfficial2023GAINPowerLogowide2500x500px.png" alt="GAIN Power" className="h-7 w-auto" />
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
                <Link to={createPageUrl("ProgramIdea")} className="block text-sm text-white/50 hover:text-white">IDEA Awards</Link>
                <Link to={createPageUrl("ProgramRootsCamp")} className="block text-sm text-white/50 hover:text-white">RootsCamp</Link>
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
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3">Organization</h4>
              <div className="space-y-2">
                <Link to={createPageUrl("About")} className="block text-sm text-white/50 hover:text-white">About</Link>
                <Link to={createPageUrl("Contact")} className="block text-sm text-white/50 hover:text-white">Contact</Link>
                <Link to={createPageUrl("Join")} className="block text-sm text-white/50 hover:text-white">Join / Donate</Link>
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-xs text-white/30">© 2026 GAINPower. All rights reserved.</p>
            <div className="flex gap-6">
              <Link to={createPageUrl("About")} className="text-xs text-white/30 hover:text-white/60">Terms</Link>
              <Link to={createPageUrl("About")} className="text-xs text-white/30 hover:text-white/60">Privacy</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}