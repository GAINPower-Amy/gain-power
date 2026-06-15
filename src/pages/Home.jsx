import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageMeta from '@/components/shared/PageMeta';
import { Search, Users, Briefcase, Building2, BookOpen, ArrowRight, Calendar, Zap } from 'lucide-react';
import moment from 'moment';
import FeaturedStrip from '@/components/home/FeaturedStrip';
import FeaturedOrganizationsCarousel from '@/components/home/FeaturedOrganizationsCarousel';
import SpotlightsSection from '@/components/home/SpotlightsSection';
import ThoughtLeadershipFeed from '@/components/home/ThoughtLeadershipFeed';
import NewsletterFeed from '@/components/home/NewsletterFeed';
import Walkthrough from '@/components/shared/Walkthrough';
import OnboardingWizard from '@/components/onboarding/OnboardingWizard';
import ForYouSection from '@/components/home/ForYouSection';
import SuggestedConnections from '@/components/home/SuggestedConnections';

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

  // Check if onboarding should show for authenticated users
  useEffect(() => {
    (async () => {
      const onboardingDone = localStorage.getItem('gainpower_onboarding_complete');
      if (onboardingDone) return;

      const isAuth = await base44.auth.isAuthenticated();
      if (!isAuth) return;

      const user = await base44.auth.me();
      if (!user) return;

      const profiles = await base44.entities.MemberProfile.filter({ user_email: user.email });
      const profile = profiles[0];

      // Show onboarding if no profile or profile is missing key info
      if (!profile || !profile.experience_level || !profile.skills?.length || !profile.here_to?.length) {
        setOnboardingUser(user);
        setOnboardingProfile(profile || null);
        setShowOnboarding(true);
      } else {
        localStorage.setItem('gainpower_onboarding_complete', 'true');
      }
    })();
  }, []);
  
  const { data: jobs = [] } = useQuery({
    queryKey: ['home_jobs'],
    queryFn: () => base44.entities.Job.filter({ status: 'published' }, '-published_at', 4),
  });

  const { data: events = [] } = useQuery({
    queryKey: ['home_events'],
    queryFn: () => base44.entities.Event.filter({ status: 'published' }, 'start_datetime', 4),
  });

  const handleSearch = (e) => {
    e.preventDefault();
    const q = e.target.search.value;
    if (q) navigate(`/Directory?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="bg-white min-h-screen">
      <Walkthrough steps={homeTourSteps} tourId="home_page_tour_v1" />
      <PageMeta title="GAIN Power | Organize. Mobilize. Win." />

      {/* Onboarding Wizard */}
      {showOnboarding && (
        <OnboardingWizard
          user={onboardingUser}
          memberProfile={onboardingProfile}
          onComplete={() => setShowOnboarding(false)}
        />
      )}

      {/* HERO SECTION */}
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
                GAIN Power connects progressive campaign staff, organizers, nonprofit leaders, and activists — one community to find opportunities, share knowledge, and build the movement.
              </p>

              <div className="flex flex-wrap gap-4 mb-10">
                <Link to="/JobProducts" className="bg-[#12ccf7] text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider text-[10px] hover:bg-[#12ccf7]/90 transition-colors">
                  Post a Job
                </Link>
                <Link to="/Apply?intent=org" className="bg-[#eb00b0] text-white px-6 py-3 rounded-full font-bold uppercase tracking-wider text-[10px] hover:bg-[#eb00b0]/90 transition-colors">
                  Create Organization Page
                </Link>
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
              <div id="tour-talent" className="bg-white rounded-2xl p-6 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform flex flex-col text-center items-center">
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

              {/* Find Jobs Card */}
              <div id="tour-jobs" className="bg-white rounded-2xl p-6 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform flex flex-col text-center items-center">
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

              {/* Hire Consultants Card */}
              <div id="tour-consultants" className="bg-white rounded-2xl p-6 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform flex flex-col text-center items-center">
                <div className="w-12 h-12 rounded-xl bg-[#eb00b0] border-2 border-black text-white flex items-center justify-center mb-4">
                  <Building2 className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight text-[#1a1a1a] mb-2">Hire Consultants</h3>
                <p className="text-xs text-gray-600 mb-6 flex-1 font-medium px-1">
                  Find consultants and services.
                </p>
                <Link to="/DirectoryConsultants" className="w-full py-2.5 px-3 rounded-lg bg-white border-2 border-black text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-bold text-[10px] uppercase tracking-wider hover:bg-[#eb00b0] hover:text-white transition-colors">
                  Browse Services
                </Link>
              </div>

              {/* Get Trained Card */}
              <div id="tour-training" className="bg-white rounded-2xl p-6 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 transition-transform flex flex-col text-center items-center">
                <div className="w-12 h-12 rounded-xl bg-[#00bf63] border-2 border-black text-white flex items-center justify-center mb-4">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight text-[#1a1a1a] mb-2">Learn Skills</h3>
                <p className="text-xs text-gray-600 mb-6 flex-1 font-medium px-1">
                  Get trained and grow your career.
                </p>
                <Link to="/LearningDashboard" className="w-full py-2.5 px-3 rounded-lg bg-white border-2 border-black text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] font-bold text-[10px] uppercase tracking-wider hover:bg-[#00bf63] hover:text-white transition-colors">
                  Browse Trainings
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NARRATIVE SECTION */}
      <section className="py-20 border-b border-black/8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-black/30 mb-3">What is GAIN Power?</p>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight leading-tight mb-6">
                The operating system for the progressive movement.
              </h2>
              <p className="text-base text-black/70 leading-relaxed mb-5">
                GAIN Power is a membership network built for the people doing the work of democracy — campaign staffers, nonprofit leaders, political consultants, organizers, and advocates across the progressive ecosystem.
              </p>
              <p className="text-base text-black/70 leading-relaxed mb-8">
                Every election cycle, hard-won expertise scatters. Vendor relationships don't carry over. Institutional knowledge evaporates. GAIN Power exists to break that cycle — creating a persistent, trusted home where the movement connects, learns, and grows stronger together.
              </p>
              <Link to="/Apply" className="inline-flex items-center gap-2 bg-black text-white px-7 py-3 rounded-full font-bold text-xs uppercase tracking-wider hover:bg-black/80 transition-colors">
                Join the Network <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { color: '#12ccf7', emoji: '🤝', title: 'Connect', desc: 'Find vetted professionals, build your network, and discover values-aligned organizations.' },
                { color: '#bffa30', emoji: '💼', title: 'Find Work', desc: 'Browse jobs at campaigns, nonprofits, and progressive organizations across the country.' },
                { color: '#eb00b0', emoji: '🏢', title: 'Find Vendors', desc: 'Search a curated directory of consultants, vendors, and service providers who share your values.' },
                { color: '#00bf63', emoji: '📚', title: 'Learn & Grow', desc: 'Access trainings, thought leadership, and career tools built for political professionals.' },
              ].map(item => (
                <div key={item.title} className="border border-black/8 rounded-2xl p-5 hover:shadow-md transition-shadow">
                  <div className="text-2xl mb-3">{item.emoji}</div>
                  <h3 className="font-black text-base uppercase tracking-tight mb-1.5" style={{ color: item.color === '#bffa30' ? '#7a9a00' : item.color }}>{item.title}</h3>
                  <p className="text-xs text-black/60 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED STRIP */}
      <FeaturedStrip />

      {/* PERSONALIZED SECTIONS (visible only to logged-in members with profiles) */}
      <ForYouSection />
      <SuggestedConnections />

      {/* FEATURED ORGANIZATIONS */}
      <FeaturedOrganizationsCarousel />

      {/* MEMBER SPOTLIGHTS */}
      <SpotlightsSection />

      {/* JOBS & EVENTS */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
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
              {jobs.map(job => (
                <Link key={job.id} to={`/job/${job.id}`} className="flex items-start gap-4 p-4 rounded-xl hover:bg-[#12ccf7]/10 transition-colors border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 bg-white mb-2">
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
              {jobs.length === 0 && (
                <div className="text-slate-500 text-sm py-8 text-center border-2 border-dashed border-slate-300 rounded-xl">
                  No jobs currently available.
                </div>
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
                    <span className="text-[10px] font-bold uppercase text-black bg-[#eb00b0] border-b-2 border-black w-full py-0.5">
                      {moment(event.start_datetime).format('MMM')}
                    </span>
                    <span className="text-lg font-black text-slate-900 mt-0.5">
                      {moment(event.start_datetime).format('D')}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-base text-slate-900 line-clamp-2">{event.title}</h3>
                    <p className="text-xs text-slate-700 font-medium mt-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {moment(event.start_datetime).format('h:mm A')}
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

      {/* LATEST POSTS */}
      <ThoughtLeadershipFeed />

      {/* NEWSLETTERS */}
      <div id="newsletters">
        <NewsletterFeed />
      </div>

      {/* CTA SECTION */}
      <section className="bg-black text-white py-24 mt-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-[#bffa30] text-xs font-bold tracking-widest uppercase mb-4">
                Grow Your Career
              </p>
              <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight leading-tight mb-6">
                Build Your Skills.<br />
                Expand Your Impact.
              </h2>
              <p className="text-white/70 text-lg mb-10 max-w-md">
                Get access to high-impact jobs, tools, and training. Join our network of progressive professionals.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/Resources" className="bg-[#bffa30] text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm hover:bg-[#a5e020] transition-colors">
                  View All Resources
                </Link>
                <Link to="/LearningDashboard" className="bg-white/10 text-white px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm hover:bg-white/20 transition-colors border border-white/20">
                  Explore Trainings
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-8 lg:border-l lg:border-white/10 lg:pl-16">
              <div>
                <h3 className="text-white/50 text-[10px] font-bold uppercase tracking-widest mb-6">For Professionals</h3>
                <ul className="space-y-4">
                  <li><Link to="/Directory" className="text-white font-semibold hover:text-[#12ccf7] transition-colors text-sm">Browse Directory</Link></li>
                  <li><Link to="/Jobs" className="text-white font-semibold hover:text-[#12ccf7] transition-colors text-sm">Find a Job</Link></li>
                  <li><Link to="/Events" className="text-white font-semibold hover:text-[#12ccf7] transition-colors text-sm">Browse Events</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-white/50 text-[10px] font-bold uppercase tracking-widest mb-6">For Organizations</h3>
                <ul className="space-y-4">
                  <li><Link to="/JobProducts" className="text-white font-semibold hover:text-[#12ccf7] transition-colors text-sm">Post a Job</Link></li>
                  <li><Link to="/SubmitResource" className="text-white font-semibold hover:text-[#12ccf7] transition-colors text-sm">Host Training</Link></li>
                  <li><Link to="/Join" className="text-white font-semibold hover:text-[#12ccf7] transition-colors text-sm">Join Directory</Link></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16">
             <div className="h-48 rounded-xl overflow-hidden relative border border-white/10">
               <img src="https://images.unsplash.com/photo-1577563908411-5077b6dc7624?q=80&amp;w=2940&amp;auto=format&amp;fit=crop" className="w-full h-full object-cover opacity-60" alt="" />
               <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-6">
                 <p className="text-white font-bold text-lg">Find your next role.</p>
               </div>
             </div>
             <div className="h-48 rounded-xl overflow-hidden relative border border-white/10">
               <img src="https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?q=80&amp;w=2940&amp;auto=format&amp;fit=crop" className="w-full h-full object-cover opacity-60" alt="" />
               <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-6">
                 <p className="text-white font-bold text-lg">Connect with leaders.</p>
               </div>
             </div>
             <div className="h-48 rounded-xl overflow-hidden relative border border-white/10">
               <img src="https://images.unsplash.com/photo-1551818255-e6e10975bc17?q=80&amp;w=2940&amp;auto=format&amp;fit=crop" className="w-full h-full object-cover opacity-60" alt="" />
               <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-6">
                 <p className="text-white font-bold text-lg">Master new skills.</p>
               </div>
             </div>
          </div>
        </div>
      </section>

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
            <Link to="/JobProducts" className="bg-black text-white px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm hover:bg-black/80 transition-colors">
              Post a Job
            </Link>
            <Link to="/WhyListYourOrg" className="bg-white text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm hover:bg-white/90 transition-colors">
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}