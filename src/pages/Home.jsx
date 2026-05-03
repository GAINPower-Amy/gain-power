import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Search, ArrowRight, Building2, Briefcase, Calendar, FileText, Users, Zap, ShoppingBag, BookOpen, Trophy } from "lucide-react";

import { Button } from "@/components/ui/button";
import PageMeta from "../components/shared/PageMeta";
import FeaturedStrip from "../components/home/FeaturedStrip";
import JobCard from "../components/shared/JobCard";
import EventCard from "../components/shared/EventCard";
import PostCard from "../components/shared/PostCard";
import NewsletterFeed from "../components/home/NewsletterFeed";
import SpotlightsSection from "../components/home/SpotlightsSection";
import TrendingSection from "../components/home/TrendingSection";
import TestimonialStrip from "../components/home/TestimonialStrip";
import ThoughtLeadershipFeed from "../components/home/ThoughtLeadershipFeed";
import ForYouSection from "../components/home/ForYouSection";
import SuggestedConnections from "../components/home/SuggestedConnections";
import FeaturedOrganizationsCarousel from "../components/home/FeaturedOrganizationsCarousel";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const { data: jobs = [] } = useQuery({
    queryKey: ["latest-jobs"],
    queryFn: () => base44.entities.Job.filter({ status: "published" }, "-published_at", 4),
  });

  const { data: events = [] } = useQuery({
    queryKey: ["upcoming-events"],
    queryFn: () => base44.entities.Event.filter({ status: "published" }, "start_datetime", 4),
  });

  const { data: allPosts = [] } = useQuery({
    queryKey: ["latest-posts"],
    queryFn: () => base44.entities.Post.filter({ status: "published" }, "-published_at", 50),
  });

  const posts = allPosts.filter(p => p.tags?.some(t => t.toLowerCase() === "home")).slice(0, 4);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(createPageUrl("Directory") + `?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="bg-white">
      <PageMeta 
        title="Home" 
        description="A Professional Network for Pro-Democracy Leaders. Organize. Mobilize. Win. GAIN Power." 
        image="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/6a45ccea3_RootsCampHands-Advisorycommitteepost.jpg"
      />
      {/* ── HERO ── */}
      <section className="relative min-h-[90vh] flex flex-col justify-end text-white overflow-hidden">
        {/* Background video */}
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover object-center"
        >
          <source src="https://www.dropbox.com/scl/fi/nu6z0v25ukzcwe0jba041/Black-and-White-with-fade-screen-No-kings-boston-video-clip.mp4?rlkey=lbgy7gdci5k06rgrw8k12crkg&st=x81es1bc&raw=1" type="video/mp4" />
          {/* Fallback image */}
          <img
            src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/6a45ccea3_RootsCampHands-Advisorycommitteepost.jpg"
            alt="RootsCamp community hands"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
        </video>
        {/* Dark overlay for text legibility */}
        <div className="absolute inset-0 bg-black/35 pointer-events-none" />
        {/* Cyan accent glow */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-[#12ccf7] blur-[220px] opacity-10 pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pb-16 md:pb-20 pt-32 w-full">

          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 bg-[#12ccf7]/15 text-[#12ccf7] text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-8">
            <Users className="w-3 h-3" />
            Leadership Network for Democracy
          </div>

          {/* Big headline */}
          <h1 className="font-black leading-[0.92] tracking-tight text-5xl sm:text-7xl md:text-8xl lg:text-[110px] uppercase">
            Organize.<br />
            Mobilize. Win.<br />
            <span className="text-[#12ccf7]">GAIN Power.</span>
          </h1>
          <div className="mt-6 max-w-2xl space-y-1">
            <p className="text-white/90 text-lg md:text-xl font-semibold leading-snug">
              The professional network and hiring platform for progressive organizations, campaigns, unions, and firms.
            </p>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 items-center w-full">
            <Link to={createPageUrl("JobProducts")} className="w-full sm:w-auto">
              <Button className="w-full sm:w-auto bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-8 py-6 text-sm font-bold uppercase tracking-wider shadow-lg">
                Post a Job
              </Button>
            </Link>
            <Link to={createPageUrl("DirectoryConsultants")} className="w-full sm:w-auto">
              <Button variant="outline" className="w-full sm:w-auto border-2 border-[#eb00b0] text-[#eb00b0] bg-transparent hover:bg-[#eb00b0] hover:text-white rounded-full px-8 py-6 text-sm font-bold uppercase tracking-wider backdrop-blur-sm transition-colors">
                Find a Consultant
              </Button>
            </Link>
          </div>

          <div className="mt-12 pt-8 border-t border-white/10 max-w-3xl">
            {/* Search */}
            <form onSubmit={handleSearch}>
              <div className="relative">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search orgs, jobs, services..."
                  className="w-full pl-12 pr-32 py-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#12ccf7]/60"
                />
                <Button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-5 text-xs font-bold uppercase tracking-wider"
                >
                  Search
                </Button>
              </div>
            </form>
          </div>

          {/* Stats bar 
          <div className="mt-12 pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: "Community Members", value: "105k+" },
              { label: "Organizations", value: "6,000+" },
              { label: "States Represented", value: "50" },
              { label: "Active Profiles", value: "22k+" },
            ].map((s) => (
              <div key={s.label}>
                <p className="text-3xl md:text-4xl font-black text-[#12ccf7]">{s.value}</p>
                <p className="text-xs text-white/30 mt-1 uppercase tracking-wider">{s.label}</p>
              </div>
            ))}
          </div>
          */}
        </div>
      </section>

      {/* ── SOCIAL PROOF ── */}
      <section className="bg-black py-8 relative z-10 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
            <div>
              <p className="text-white/50 text-xs uppercase tracking-widest font-bold mb-1">Trusted Nationwide</p>
              <p className="text-white/80 text-base font-medium leading-tight max-w-sm">The ecosystem powering progressive politics and campaigns.</p>
            </div>
            <div className="flex flex-wrap justify-center md:justify-end gap-10 md:gap-16">
              <div>
                <p className="text-3xl md:text-4xl font-black text-[#12ccf7]">15,000+</p>
                <p className="text-[10px] text-white/50 uppercase tracking-widest font-bold mt-1">Professionals</p>
              </div>
              <div>
                <p className="text-3xl md:text-4xl font-black text-[#bffa30]">8,000+</p>
                <p className="text-[10px] text-white/50 uppercase tracking-widest font-bold mt-1">Organizations</p>
              </div>
              <div>
                <p className="text-3xl md:text-4xl font-black text-[#eb00b0]">1,000+</p>
                <p className="text-[10px] text-white/50 uppercase tracking-widest font-bold mt-1">Firms & Vendors</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── ACTION BLOCK ── */}
      <section className="bg-slate-50 border-b border-slate-200 py-20 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <p className="text-xs font-bold uppercase tracking-widest text-[#144fd9] mb-3">Start Here</p>
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight text-slate-900">What do you want to do?</h2>
            <p className="text-slate-500 mt-4 text-xl max-w-2xl mx-auto">Connect, hire, and build with the progressive ecosystem.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Link to={createPageUrl("People")} className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm hover:shadow-xl hover:border-[#12ccf7] transition-all duration-300 group flex flex-col h-full hover:-translate-y-1">
              <div className="bg-[#12ccf7]/10 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Users className="w-7 h-7 text-[#12ccf7]" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight mb-3 text-slate-900">Find Talent</h3>
              <p className="text-slate-500 text-base leading-relaxed flex-grow mb-8">Search for progressive professionals and future hires.</p>
              <Button className="w-full bg-[#12ccf7]/10 text-[#12ccf7] hover:bg-[#12ccf7] hover:text-black font-bold uppercase tracking-wider transition-colors py-6 shadow-none">
                Browse Talent
              </Button>
            </Link>
            
            <Link to={createPageUrl("Jobs")} className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm hover:shadow-xl hover:border-[#bffa30] transition-all duration-300 group flex flex-col h-full hover:-translate-y-1">
              <div className="bg-[#bffa30]/20 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Briefcase className="w-7 h-7 text-slate-900" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight mb-3 text-slate-900">Find Jobs</h3>
              <p className="text-slate-500 text-base leading-relaxed flex-grow mb-8">Explore roles across campaigns, advocacy, and firms.</p>
              <Button className="w-full bg-[#bffa30]/20 text-slate-900 hover:bg-[#bffa30] hover:text-black font-bold uppercase tracking-wider transition-colors py-6 shadow-none">
                Browse Jobs
              </Button>
            </Link>
            
            <Link to={createPageUrl("DirectoryConsultants")} className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm hover:shadow-xl hover:border-[#eb00b0] transition-all duration-300 group flex flex-col h-full hover:-translate-y-1">
              <div className="bg-[#eb00b0]/10 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Building2 className="w-7 h-7 text-[#eb00b0]" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight mb-3 text-slate-900">Hire Vendors</h3>
              <p className="text-slate-500 text-base leading-relaxed flex-grow mb-8">Find consultants, tech, and services for your work.</p>
              <Button className="w-full bg-[#eb00b0]/10 text-[#eb00b0] hover:bg-[#eb00b0] hover:text-white font-bold uppercase tracking-wider transition-colors py-6 shadow-none">
                Browse Services
              </Button>
            </Link>
            
            <Link to="/UserSettings" className="bg-white rounded-[2rem] p-8 border border-slate-200 shadow-sm hover:shadow-xl hover:border-[#144fd9] transition-all duration-300 group flex flex-col h-full hover:-translate-y-1">
              <div className="bg-[#144fd9]/10 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Zap className="w-7 h-7 text-[#144fd9]" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight mb-3 text-slate-900">Build Profile</h3>
              <p className="text-slate-500 text-base leading-relaxed flex-grow mb-8">Get discovered, apply faster, and connect your work.</p>
              <Button className="w-full bg-[#144fd9]/10 text-[#144fd9] hover:bg-[#144fd9] hover:text-white font-bold uppercase tracking-wider transition-colors py-6 shadow-none">
                Update Profile
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── FEATURED STRIP ── */}
      <FeaturedStrip />

      {/* ── FOR YOU SECTION ── */}
      <ForYouSection />

      {/* ── SUGGESTED CONNECTIONS ── */}
      <SuggestedConnections />

      {/* ── FIND SERVICES & PARTNERS ── */}
      <section className="bg-white py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-end justify-between mb-10 border-b-2 border-black pb-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Vendors & Marketplace</p>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Find Services & Partners</h2>
              <p className="text-black/60 mt-2">Discover trusted consultants, firms, technology, products, and services.</p>
            </div>
            <Link
              to={createPageUrl("DirectoryConsultants")}
              className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors mb-1"
            >
              Browse All Vendors & Services <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { title: "Digital & Advertising", desc: "Ads, media buying, & digital strategy" },
              { title: "Fundraising", desc: "Direct mail, email, & donor modeling" },
              { title: "Field & Organizing", desc: "Canvassing, phone banking, & tools" },
              { title: "Data, Tech & CRM", desc: "Software, voter files, & analytics" },
              { title: "Polling & Research", desc: "Public opinion & opposition research" },
              { title: "Direct Mail & Creative", desc: "Print, design, & video production" },
              { title: "Compliance, Legal & Finance", desc: "FEC compliance, accounting, & legal" },
              { title: "HR, Payroll & Benefits", desc: "Staffing, payroll, & employer of record" },
            ].map((cat) => (
              <Link
                key={cat.title}
                to={createPageUrl("DirectoryConsultants") + `?q=${encodeURIComponent(cat.title)}`}
                className="group bg-slate-50 border border-slate-200 rounded-2xl p-6 hover:shadow-lg hover:border-black/20 transition-all flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-bold text-black mb-2 leading-tight">{cat.title}</h3>
                  <p className="text-black/60 text-xs leading-relaxed">{cat.desc}</p>
                </div>
                <div className="mt-6 flex items-center text-[#144fd9] text-xs font-bold uppercase tracking-wider group-hover:gap-2 transition-all">
                  Browse <ArrowRight className="w-3 h-3 ml-1" />
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link to={createPageUrl("DirectoryConsultants")}>
              <Button className="bg-[#eb00b0] text-white hover:bg-[#eb00b0]/90 rounded-full px-10 py-6 font-bold uppercase tracking-wider text-sm shadow-md">
                Browse All Services
              </Button>
            </Link>
            <Link to={createPageUrl("WhyListYourOrg")} className="text-sm font-semibold text-[#144fd9] hover:text-[#144fd9]/80 transition-colors flex items-center gap-1">
              Claim or upgrade your vendor profile <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── FEATURED ORGS ── */}
      <FeaturedOrganizationsCarousel />

      {/* ── JOBS + EVENTS side by side ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20 grid md:grid-cols-2 gap-12">
        {/* Jobs */}
        <div>
          <div className="flex items-end justify-between mb-6 border-b-2 border-black pb-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Open Roles</p>
              <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Latest Jobs</h2>
            </div>
            <Link
              to={createPageUrl("Jobs")}
              className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors mb-1"
            >
              All Jobs <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="space-y-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>

        {/* Events */}
        {events.length > 0 && (
          <div>
            <div className="flex items-end justify-between mb-6 border-b-2 border-black pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Coming Up</p>
                <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Events</h2>
              </div>
              <Link
                to={createPageUrl("Events")}
                className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors mb-1"
              >
                All Events <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            <div className="space-y-3">
              {events.map((ev) => (
                <EventCard key={ev.id} event={ev} />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ── POSTS ── */}
      {posts.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20">
          <div className="flex items-end justify-between mb-8 border-b-2 border-black pb-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">From the Community</p>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Latest Posts</h2>
            </div>
            <Link
              to={createPageUrl("Posts")}
              className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors mb-1"
            >
              View All <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* ── MEMBER SPOTLIGHTS ── */}
      <SpotlightsSection />

      {/* ── TRENDING ── */}
      <TrendingSection />

      {/* ── THOUGHT LEADERSHIP ── */}
      <ThoughtLeadershipFeed />

      {/* ── NEWSLETTERS ── */}
      <NewsletterFeed />

      {/* ── LEARNING & DEVELOPMENT ── */}
      <section className="mt-20 bg-black text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-[500px] h-[300px] rounded-full bg-[#bffa30] blur-[160px] opacity-10 pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-16 relative grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#bffa30] mb-3">Professional Development</p>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight leading-tight mb-4">
              Build your skills,<br />expand your impact,<br /><span className="text-[#bffa30]">lead with confidence.</span>
            </h2>
            <p className="text-white/50 text-sm leading-relaxed max-w-md">
              Access training programs, webinars, workshops, and resources designed for pro-democracy leaders at every career stage — from campaign basics to executive leadership development.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={createPageUrl("Resources")}>
                <Button className="bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full px-6 text-xs font-bold uppercase tracking-wider">
                  Explore Learning Resources
                </Button>
              </Link>
              <Link to={createPageUrl("Events")}>
                <Button variant="outline" className="bg-transparent border-white/20 text-white hover:bg-white/10 rounded-full px-6 text-xs font-bold uppercase tracking-wider">
                  Browse Training Events
                </Button>
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Campaign Training", count: "Strategy, field & digital" },
              { label: "Leadership Development", count: "Management & coaching" },
              { label: "Tech & Data Skills", count: "Tools, analytics & targeting" },
              { label: "Fundraising", count: "Donor relations & finance" },
              { label: "Communications", count: "Messaging & media training" },
              { label: "Organizing", count: "Community & coalition building" },
            ].map((cat) => (
              <Link
                key={cat.label}
                to={createPageUrl("Resources")}
                className="group p-4 border border-white/10 rounded-xl hover:border-[#bffa30]/40 hover:bg-white/5 transition-all"
              >
                <p className="text-white text-xs font-bold">{cat.label}</p>
                <p className="text-white/30 text-[10px] mt-1">{cat.count}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS STRIP ── */}
      <TestimonialStrip />

      {/* ── VALUES STRIP ── */}
      <section className="mt-20 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-3 gap-0 border border-black/10 rounded-2xl overflow-hidden">
            {[
              {
                color: "#12ccf7",
                label: "Network & Connect",
                image: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=600&q=80&auto=format&fit=crop",
                text: "Build meaningful relationships with peers, mentors, and leaders across the pro-democracy movement — collaborate, share knowledge, and grow together.",
              },
              {
                color: "#bffa30",
                label: "Learn & Develop",
                image: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=600&q=80&auto=format&fit=crop",
                text: "Access training, workshops, and resources to sharpen your skills — from campaign fundamentals to advanced leadership and management techniques.",
              },
              {
                color: "#eb00b0",
                label: "Lead with Impact",
                image: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=600&q=80&auto=format&fit=crop",
                text: "Apply your knowledge, mentor others, and take on leadership roles that strengthen democracy and expand progressive power at every level.",
              },
            ].map((v) => (
              <div key={v.label} className="relative group overflow-hidden" style={{ minHeight: 280 }}>
                <img
                  src={v.image}
                  alt={v.label}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/20" />
                <div className="relative p-8 flex flex-col justify-end h-full" style={{ minHeight: 280 }}>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] mb-2" style={{ color: v.color }}>{v.label}</span>
                  <p className="text-white/70 text-sm leading-relaxed">{v.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AWARDS STRIP ── */}
      <section className="mt-20 bg-[#F720BB] overflow-hidden relative">
        <div className="absolute inset-0 opacity-10">
          <img src="https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1600&q=80" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-start gap-5">
            <div className="shrink-0 bg-white/20 rounded-full p-3">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/70 mb-1">Recognizing Excellence</p>
              <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-white leading-tight">
                Powerful IDEA Awards
              </h3>
              <p className="text-white/90 text-sm mt-1 max-w-xl leading-relaxed">
                Celebrating the boldest leaders, campaigns, and technology in the pro-democracy movement.
              </p>
            </div>
          </div>
          <div className="shrink-0 flex flex-col sm:flex-row gap-3">
            <Link to={createPageUrl("Awards")}>
              <Button className="bg-white text-black hover:bg-white/90 rounded-full px-7 text-xs font-bold uppercase tracking-wider whitespace-nowrap">
                View Awards
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── MPX STRIP ── */}
      <section className="mt-20 bg-[#12ccf7] overflow-hidden relative">
        <div className="absolute inset-0 opacity-10">
          <img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1600&q=80" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-start gap-5">
            <div className="shrink-0 bg-black/10 rounded-full p-3">
              <Briefcase className="w-6 h-6 text-black" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-black/50 mb-1">GAIN Power × MPX Partnership</p>
              <h3 className="text-xl md:text-2xl font-black uppercase tracking-tight text-black leading-tight">
                Stronger Employers. Stronger Campaigns.
              </h3>
              <p className="text-black/60 text-sm mt-1 max-w-xl leading-relaxed">
                Payroll, benefits & HR designed for campaigns — <strong>get 10% off your first 6 months</strong> with the exclusive GAIN Power discount.
              </p>
            </div>
          </div>
          <div className="shrink-0 flex flex-col sm:flex-row gap-3">
            <Link to={createPageUrl("ProgramMPX")}>
              <Button className="bg-black text-white hover:bg-black/80 rounded-full px-7 text-xs font-bold uppercase tracking-wider whitespace-nowrap">
                Claim 10% Off
              </Button>
            </Link>
            <a href="https://mpxprofessional.com/" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="border-black/20 text-black hover:bg-black/10 rounded-full px-7 text-xs font-bold uppercase tracking-wider whitespace-nowrap">
                Visit MPX <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="mt-24 bg-black">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-20 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/30 mb-2">Join the Network</p>
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tight text-white leading-tight">
              Connect. Learn.<br />
              <span className="text-[#12ccf7]">Lead Together.</span>
            </h2>
            <p className="mt-4 text-white/40 text-sm max-w-sm leading-relaxed">
              Join a professional community of pro-democracy leaders, access world-class training programs, and build the relationships that will power your career in progressive politics.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link to={createPageUrl("Join")}>
              <Button className="bg-white text-black hover:bg-white/90 rounded-full px-8 py-6 text-sm font-bold uppercase tracking-wider">
                Join the Network
              </Button>
            </Link>
            <Link to={createPageUrl("People")}>
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 rounded-full px-8 py-6 text-sm font-bold uppercase tracking-wider">
                Explore Members
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}