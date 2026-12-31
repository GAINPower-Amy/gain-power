import { useAuth } from "@/lib/AuthContext";
import MonthlyCover from '@/components/home/MonthlyCover';
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageMeta from '@/components/shared/PageMeta';
import { Search, Users, Briefcase, Building2, Landmark, ArrowRight, Calendar } from 'lucide-react';
import moment from 'moment';
import FeaturedStrip from '@/components/home/FeaturedStrip';
import FeaturedOrganizationsCarousel from '@/components/home/FeaturedOrganizationsCarousel';
import SpotlightsSection from '@/components/home/SpotlightsSection';
import ShareStoryCTA from '@/components/home/ShareStoryCTA';
import ThoughtLeadershipFeed from '@/components/home/ThoughtLeadershipFeed';
import NewsletterFeed from '@/components/home/NewsletterFeed';
import Walkthrough from '@/components/shared/Walkthrough';
import AdBanner from '@/components/shared/AdBanner';
import OnboardingWizard from '@/components/onboarding/OnboardingWizard';
import ForYouSection from '@/components/home/ForYouSection';
import SuggestedConnections from '@/components/home/SuggestedConnections';
import PlatformStats from '@/components/home/PlatformStats';
import ContributeActionBar from '@/components/home/ContributeActionBar';
import MarketplaceTeaser from '@/components/home/MarketplaceTeaser';
import HomeDashboard from '@/pages/HomeDashboard';
import { isPublicPreview } from '@/lib/publicPreview';

export default function Home() {
  const homeTourSteps = [
    {
      target: '#tour-search',
      title: 'Global Search',
      content: 'Search for anything across the GAIN Power platform - organizations, jobs, and services.'
    },
    {
      target: '#tour-talent',
      title: 'Find Talent & Members',
      content: 'Browse the directory for progressive professionals and build your network.'
    },
    {
      target: '#tour-jobs',
      title: 'Find Jobs',
      content: 'Explore career opportunities across campaigns and progressive organizations.'
    },
    {
      target: '#tour-consultants',
      title: 'Hire Consultants',
      content: 'Discover vetted vendors and services to help you win.'
    },
    {
      target: '#tour-training',
      title: 'Get Trained',
      content: 'Access learning materials and grow your skills to advance your career.'
    }
  ];
  const navigate = useNavigate();
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingUser, setOnboardingUser] = useState(null);
  const [onboardingProfile, setOnboardingProfile] = useState(null);
  const [isAuth, setIsAuth] = useState(null);
  const classic = new URLSearchParams(window.location.search).get('layout') === 'classic';
  // ?preview=public renders the public page even for a signed-in admin.
  const { user: viewer } = useAuth();
  const forcePublicView = isPublicPreview() || (!classic && viewer?.role === "admin" && new URLSearchParams(window.location.search).get("homeView") === "visitor");

  // Initialize with a random video on load
  useEffect(() => {
    setCurrentVideoIndex(Math.floor(Math.random() * 3)); // 3 is the length of heroVideos
  }, []);
  const videoRef = useRef(null);

  const heroVideos = [
    "https://media.base44.com/videos/public/698df6f8e4033c78a98bc691/1289b8cae_IMG_15231.mov",
    "https://media.base44.com/videos/public/698df6f8e4033c78a98bc691/6a6b13fcd_NoKingsBostonclip.mov",
    "https://media.base44.com/videos/public/698df6f8e4033c78a98bc691/934510043_IMG_6154.mov"
  ];

  const handleVideoEnded = () => {
    setCurrentVideoIndex((prev) => (prev + 1) % heroVideos.length);
  };

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(e => console.log("Video play error:", e));
    }
  }, [currentVideoIndex]);

  // Check auth status
  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated().catch(() => false);
      setIsAuth(auth);
    })();
  }, []);

  // Check if onboarding should show for authenticated users
  useEffect(() => {
    (async () => {
      if (forcePublicView) return;
      const authCheck = await base44.auth.isAuthenticated();
      if (!authCheck) return;

      const user = await base44.auth.me();
      if (!user) return;

      const reconciled = await base44.functions.invoke('reconcileUserIdentity', {});
      const payload = reconciled?.data || reconciled;
      const profile = payload?.profile || null;

      // Server-backed onboarding state is authoritative. localStorage is only a convenience cache.
      if (!profile?.onboarding_complete) {
        setOnboardingUser(user);
        setOnboardingProfile(profile);
        setShowOnboarding(true);
      } else {
        localStorage.setItem('gainpower_onboarding_complete', 'true');
      }
    })();
  }, []);
  
  const { data: jobs = [], isLoading: jobsLoading, isError: jobsError } = useQuery({
    queryKey: ['home_jobs'],
    queryFn: async () => {
      const results = await base44.entities.Job.filter({ status: 'published' }, '-created_date', 20);
      return results.slice(0, 4);
    },
    staleTime: 30000,
  });

  const { data: events = [] } = useQuery({
    queryKey: ['home_events'],
    queryFn: () => base44.entities.Event.filter({ status: 'published' }, 'start_time', 4),
  });

  const handleSearch = (e) => {
    e.preventDefault();
    const q = e.target.search.value;
    if (q) {
      document.dispatchEvent(new CustomEvent('open-global-search', { detail: { query: q } }));
      e.target.reset();
    }
  };

  // Keep the same cover mounted while resolving the feed below it.
  if (isAuth === null && !classic && !forcePublicView) {
    return <div className="bg-[#e9e7e7] min-h-screen"><MonthlyCover key="issue" /></div>;
  }

  // Signed-in members land on the activity-feed dashboard.
  if (isAuth && !forcePublicView) {
    return (
      <div className="bg-[#e9e7e7] min-h-screen">
        <PageMeta title="Leadership Network for Democracy Professionals" description="GAIN Power connects progressive campaign staff, organizers, nonprofit leaders and activists to find jobs, share knowledge and build the movement." />
        {showOnboarding && (
          <OnboardingWizard
            user={onboardingUser}
            memberProfile={onboardingProfile}
            onComplete={() => setShowOnboarding(false)}
          />
        )}
        {new URLSearchParams(window.location.search).get('layout') === 'classic' ? (
          <a href="?layout=cover" className="fixed bottom-6 left-4 z-50 bg-black text-white p-3 rounded">View POWERFUL cover</a>
        ) : <MonthlyCover key="issue" />}
        <HomeDashboard singleScroll={!classic} />
      </div>
    );
  }

  return (
    <div className="bg-[#e9e7e7] min-h-screen">
      {classic && <Walkthrough steps={homeTourSteps} tourId="home_page_tour_v1" />}
      <PageMeta title="Leadership Network for Democracy Professionals" description="GAIN Power connects progressive campaign staff, organizers, nonprofit leaders and activists to find jobs, share knowledge and build the movement." />

      {/* Onboarding Wizard */}
      {showOnboarding && (
        <OnboardingWizard
          user={onboardingUser}
          memberProfile={onboardingProfile}
          onComplete={() => setShowOnboarding(false)}
        />
      )}

      {new URLSearchParams(window.location.search).get('layout') !== 'classic' ? <MonthlyCover key="issue" /> : <>
      <a href="?layout=cover" className="fixed bottom-6 left-4 z-50 bg-black text-white p-3 rounded">View POWERFUL cover</a>
      <section className="relative bg-black pt-32 pb-24 lg:pt-40 lg:pb-32 overflow-hidden">
        {/* Background Video */}
        <div className="absolute inset-0 opacity-60">
          {heroVideos.length > 0 && (
            <video 
              ref={videoRef}
              src={heroVideos[currentVideoIndex]} 
              autoPlay
              muted
              playsInline
              poster="https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?q=80&amp;w=2940&amp;auto=format&amp;fit=crop"
              onEnded={handleVideoEnded}
              onError={handleVideoEnded}
              className="w-full h-full object-cover object-center grayscale"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            {/* LEFT COLUMN: HERO TEXT */}
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-1.5 mb-6">
                <span className="w-2 h-2 rounded-full bg-[#12ccf7]"></span>
                <span className="text-[#12ccf7] text-[10px] font-bold tracking-widest uppercase">
                  Leadership Network for Democracy
                </span>
              </div>
              
              <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight leading-[1.05] mb-6 uppercase">
                Organize.<br />
                Mobilize. Win.<br />
                <span className="text-[#12ccf7]">Gain Power.</span>
              </h1>
              
              <p className="text-lg text-white/80 leading-relaxed mb-8 font-medium">
                <strong className="text-white">Our mission:</strong> to power the people who power democracy. GAIN Power connects progressive campaign staff, organizers, nonprofit leaders, and activists — one community to find opportunities, share knowledge, and build the movement.
              </p>

              <div className="flex flex-wrap gap-4 mb-10">
                <Link to="/Apply" className="bg-[#bffa30] text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider text-[10px] hover:bg-[#bffa30]/90 transition-colors">
                  Join GAIN Power
                </Link>
                <Link to="/post-a-job" className="bg-[#12ccf7] text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider text-[10px] hover:bg-[#12ccf7]/90 transition-colors">
                  Post a Job
                </Link>
                <Link to="/Apply?intent=org" className="bg-[#12ccf7] text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider text-[10px] hover:bg-[#12ccf7]/90 transition-colors">
                  Create Organization Page
                </Link>
                <a href="https://gainpower.substack.com" target="_blank" rel="noopener noreferrer" className="bg-white text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider text-[10px] hover:bg-white/90 transition-colors">
                  Get the Newsletter
                </a>
              </div>
              
              <form id="tour-search" onSubmit={handleSearch} className="flex items-center max-w-xl bg-[#1a1a1a]/80 backdrop-blur-md border border-white/10 rounded-full p-2">
                <div className="flex-1 flex items-center pl-4">
                  <Search className="w-5 h-5 text-white/40 mr-3 shrink-0" />
                  <input 
                    type="text" 
                    name="search"
                    placeholder="Search orgs, jobs, services..." 
                    className="w-full bg-transparent text-white placeholder:text-white/40 border-none outline-none focus:ring-0"
                  />
                </div>
                <button type="submit" className="bg-[#12ccf7] hover:bg-[#12ccf7]/90 text-black px-6 py-2.5 rounded-full font-bold uppercase tracking-wider text-xs transition-colors whitespace-nowrap ml-2">
                  Search
                </button>
              </form>
            </div>

            {/* RIGHT COLUMN: WIDGETS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Find Talent & Members Card */}
              <div id="tour-talent" className="bg-white rounded-2xl border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform flex flex-col text-center items-center overflow-hidden">
                <div className="w-full h-24 relative overflow-hidden shrink-0">
                  <img src="https://base44.app/api/apps/698df6f8e4033c78a98bc691/files/mp/public/698df6f8e4033c78a98bc691/e9117d284_gainpower-make-connections.png" alt="GAIN Power members shaking hands at RootsCamp" className="w-full h-full object-cover object-[50%_35%]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#12ccf7]/40 to-transparent" />
                </div>
                <div className="p-6 w-full flex flex-col items-center flex-1">
                <div className="w-12 h-12 rounded-xl bg-[#12ccf7] border-2 border-black text-black flex items-center justify-center mb-4">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight text-[#1a1a1a] mb-2">Make Connections</h3>
                <p className="text-xs text-gray-600 mb-6 flex-1 font-medium px-1">
                  Meet progressive professionals and grow your network.
                </p>
                <Link to="/People" className="w-full py-2.5 px-3 rounded-lg bg-white border-2 border-black text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-bold text-[10px] uppercase tracking-wider hover:bg-[#12ccf7] transition-colors">
                  Find People
                </Link>
                </div>
              </div>

              {/* Find Jobs Card */}
              <div id="tour-jobs" className="bg-white rounded-2xl border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform flex flex-col text-center items-center overflow-hidden">
                <div className="w-full h-24 relative overflow-hidden shrink-0">
                  <img src="https://base44.app/api/apps/698df6f8e4033c78a98bc691/files/mp/public/698df6f8e4033c78a98bc691/4a4f39eea_gainpower-find-jobs.png" alt="Job seekers meeting an employer at a GAIN Power career fair" className="w-full h-full object-cover object-center" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#bffa30]/40 to-transparent" />
                </div>
                <div className="p-6 w-full flex flex-col items-center flex-1">
                <div className="w-12 h-12 rounded-xl bg-[#bffa30] border-2 border-black text-black flex items-center justify-center mb-4">
                  <Briefcase className="w-6 h-6 text-black" />
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight text-[#1a1a1a] mb-2">Find Jobs</h3>
                <p className="text-xs text-gray-600 mb-6 flex-1 font-medium px-1">
                  Explore roles across campaigns.
                </p>
                <Link to="/Jobs" className="w-full py-2.5 px-3 rounded-lg bg-white border-2 border-black text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-bold text-[10px] uppercase tracking-wider hover:bg-[#bffa30] transition-colors">
                  Browse Jobs
                </Link>
                </div>
              </div>

              {/* Hire Consultants Card */}
              <div id="tour-consultants" className="bg-white rounded-2xl border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform flex flex-col text-center items-center overflow-hidden">
                <div className="w-full h-24 relative overflow-hidden shrink-0">
                  <img src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=70" alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
                </div>
                <div className="p-6 w-full flex flex-col items-center flex-1">
                <div className="w-12 h-12 rounded-xl bg-black border-2 border-black text-white flex items-center justify-center mb-4">
                  <Building2 className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight text-[#1a1a1a] mb-2">Browse Business & Consultants</h3>
                <p className="text-xs text-gray-600 mb-6 flex-1 font-medium px-1">
                  Consultants, products and services, tools, technology, vendors.
                </p>
                <Link to="/democracydirectory/marketplace" className="w-full py-2.5 px-3 rounded-lg bg-white border-2 border-black text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-bold text-[10px] uppercase tracking-wider hover:bg-[#12ccf7] hover:text-white transition-colors">
                  Browse Services
                </Link>
                </div>
              </div>

              {/* Browse Organizations Card */}
              <div id="tour-organizations" className="bg-white rounded-2xl border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform flex flex-col text-center items-center overflow-hidden">
                <div className="w-full h-24 relative overflow-hidden shrink-0">
                  <img src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=70" alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#22b370]/40 to-transparent" />
                </div>
                <div className="p-6 w-full flex flex-col items-center flex-1">
                <div className="w-12 h-12 rounded-xl bg-[#22b370] border-2 border-black text-white flex items-center justify-center mb-4">
                  <Landmark className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight text-[#1a1a1a] mb-2">Browse Organizations</h3>
                <p className="text-xs text-gray-600 mb-6 flex-1 font-medium px-1">
                  Find government, political organizations, nonprofits, businesses, and media.
                </p>
                <Link to="/democracydirectory" className="w-full py-2.5 px-3 rounded-lg bg-white border-2 border-black text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-bold text-[10px] uppercase tracking-wider hover:bg-[#22b370] hover:text-white transition-colors">
                  Browse Organizations
                </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      </>}
      {/* CONTRIBUTE ACTION BAR (logged-in users only) */}
      {isAuth && !forcePublicView && <ContributeActionBar />}

{classic && <>
      {/* PLATFORM STATS */}
      <PlatformStats />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
        <AdBanner placement="home_sidebar" className="aspect-[3/2]" />
      </div>

</>}
      {/* JOBS & EVENTS — Tier 1, kept high on the page */}
      <section className={classic ? "max-w-6xl mx-auto px-4 sm:px-6 py-20" : "max-w-7xl mx-auto px-4 sm:px-6 py-6"}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          {/* JOBS */}
          <div>
            <div className="flex items-end justify-between mb-8 border-b-4 border-black pb-4">
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight drop-shadow-[2px_2px_0px_rgba(0,0,0,0.1)]">Jobs</h2>
              <Link to="/Jobs" className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/60 hover:text-black transition-colors mb-1">
                All Jobs <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            <div className="space-y-4">
              {jobsLoading ? (
                <>
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex items-start gap-4 p-4 rounded-xl border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] bg-white animate-pulse">
                      <div className="w-12 h-12 rounded-lg bg-black/5 shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-black/5 rounded w-3/4" />
                        <div className="h-3 bg-black/5 rounded w-1/2" />
                        <div className="h-3 bg-black/5 rounded w-1/3" />
                      </div>
                    </div>
                  ))}
                </>
              ) : (
                <>
                  {jobs.map(job => (
                    <Link key={job.id} to={`/job/${job.slug || job.id}`} className="flex items-start gap-4 p-4 rounded-xl hover:bg-[#12ccf7]/10 transition-colors border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 bg-white mb-2">
                      <div className="w-12 h-12 rounded-lg bg-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center shrink-0 overflow-hidden">
                        {job.org_logo ? (
                          <img src={job.org_logo} alt={job.org_name} className="w-full h-full object-cover" />
                        ) : (
                          <Briefcase className="w-6 h-6 text-slate-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-base text-slate-900 line-clamp-1">{job.title}</h3>
                        <p className="text-sm text-slate-700 font-medium">{job.org_name}</p>
                        <p className="text-xs text-slate-500 mt-1">{job.location_text}</p>
                      </div>
                      {job.featured && (
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-[#12ccf7] text-black border-2 border-black px-2 py-1 rounded shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                          Featured
                        </span>
                      )}
                    </Link>
                  ))}
                  {!jobsLoading && jobs.length === 0 && (
                    <div className="text-slate-500 text-sm py-8 text-center border-2 border-dashed border-slate-300 rounded-xl">
                      {jobsError ? "Unable to load jobs right now. Please refresh." : "No jobs currently available."}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* EVENTS */}
          <div>
            <div className="flex items-end justify-between mb-8 border-b-4 border-black pb-4">
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight drop-shadow-[2px_2px_0px_rgba(0,0,0,0.1)]">Events</h2>
              <Link to="/Events" className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/60 hover:text-black transition-colors mb-1">
                All Events <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            <div className="space-y-4">
              {events.map(event => (
                <Link key={event.id} to={`/event/${event.slug || event.id}`} className="flex items-start gap-4 p-4 rounded-xl hover:bg-[#bffa30]/20 transition-colors border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 bg-white mb-2">
                  <div className="w-14 h-14 rounded-xl bg-white border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex flex-col items-center justify-center shrink-0 overflow-hidden text-center">
                    <span className="text-[10px] font-bold uppercase text-black bg-black border-b-2 border-black w-full py-0.5">
                      {moment(event.start_time).format('MMM')}
                    </span>
                    <span className="text-lg font-black text-slate-900 mt-0.5">
                      {moment(event.start_time).format('D')}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-base text-slate-900 line-clamp-2">{event.title}</h3>
                    <p className="text-xs text-slate-700 font-medium mt-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {moment(event.start_time).format('h:mm A')}
                    </p>
                  </div>
                </Link>
              ))}
              {events.length === 0 && (
                <div className="text-slate-500 text-sm py-8 text-center border-2 border-dashed border-slate-300 rounded-xl">
                  No upcoming events.
                </div>
              )}
            </div>
          </div>
          
        </div>
      </section>
{!classic && <>
      {/* PLATFORM STATS */}
      <PlatformStats />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
        <AdBanner placement="home_sidebar" className="aspect-[3/2]" />
      </div>

</>}


      {/* PERSONALIZED SECTIONS (visible only to logged-in members with profiles) */}
      <ForYouSection />
      <SuggestedConnections />

      {/* FEATURED STRIP */}
      <FeaturedStrip />

      {/* MARKETPLACE TEASER */}
      <MarketplaceTeaser />

      {/* FEATURED ORGANIZATIONS */}
      <FeaturedOrganizationsCarousel />

      {/* MEMBER SPOTLIGHTS (success stories) */}
      <SpotlightsSection />

      {/* PERSISTENT CTA — always visible */}
      <ShareStoryCTA />

      {/* LATEST POSTS */}
      <ThoughtLeadershipFeed />

      {/* NEWSLETTERS */}
      <div id="newsletters">
        <NewsletterFeed />
      </div>

      {/* STRONGER EMPLOYERS BANNER */}
      <section className="bg-[#12ccf7] py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center shrink-0">
              <Briefcase className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-black uppercase tracking-tight text-black mb-1">
                Stronger Employers. Stronger Campaigns.
              </h3>
              <p className="text-black/80 font-medium text-sm">
                Join GAIN Power's employer network to recruit top progressive talent.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/post-a-job" className="bg-black text-white px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm hover:bg-black/80 transition-colors">
              Post a Job
            </Link>
            <Link to="/WhyListYourOrg" className="bg-white text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm hover:bg-white/90 transition-colors">
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* DIVERSITY & ANTI-RACISM COMMITMENT — kept low on the page, compact */}
      <section className="bg-[#bffa30] py-7 border-y-4 border-black">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_0.4fr] gap-5 items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/50 mb-1.5">OUR COMMITMENT</p>
              <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight leading-tight mb-2">We Are Doubling Down on Diversity, Equity, Inclusion, Accessibility & Anti-Racism.</h2>
              <p className="text-black/70 text-sm leading-relaxed">At a moment when DEI and efforts to confront inequality are facing political attacks and institutional retreat, GAIN Power is choosing the opposite direction. We are committed to expanding who gets access, opportunity, visibility, work, contracts, leadership, and power across the democracy workforce.</p>
            </div>
            <div className="lg:text-right">
              <Link to="/diversity" className="inline-flex items-center gap-2 bg-black text-white rounded-full px-5 py-2.5 font-bold uppercase tracking-wider text-[11px] hover:bg-[#144fd9] transition-colors">
                Read Our Commitment <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* OUR STORY TEASER */}
      <section className="relative bg-black text-white py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#12ccf7]/20 via-[#144fd9]/10 to-black" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-[#12ccf7] text-xs font-bold tracking-[0.3em] uppercase mb-6">Why GAIN Power Exists</p>
          <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight leading-tight mb-6">
            We power the people who power democracy.
          </h2>
          <p className="text-white/60 text-lg mb-10 max-w-xl mx-auto">
            The story behind a leadership network built for everyone who refuses to sit this out.
          </p>
          <Link to="/our-story" className="inline-flex items-center gap-2 bg-white text-black px-8 py-4 rounded-full font-bold uppercase tracking-wider text-sm hover:bg-white/90 transition-colors">
            Experience Our Story <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}