import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Search, ArrowRight, Building2, Briefcase, Calendar, FileText, Users, Zap, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import OrgCard from "../components/shared/OrgCard";
import FeaturedStrip from "../components/home/FeaturedStrip";
import JobCard from "../components/shared/JobCard";
import EventCard from "../components/shared/EventCard";
import PostCard from "../components/shared/PostCard";
import NewsletterFeed from "../components/home/NewsletterFeed";

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const { data: orgs = [] } = useQuery({
    queryKey: ["featured-orgs"],
    queryFn: () => base44.entities.Organization.filter({ status: "approved", featured: true }, "-created_date", 6),
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["latest-jobs"],
    queryFn: () => base44.entities.Job.filter({ status: "published" }, "-published_at", 4),
  });

  const { data: events = [] } = useQuery({
    queryKey: ["upcoming-events"],
    queryFn: () => base44.entities.Event.filter({ status: "published" }, "start_datetime", 4),
  });

  const { data: posts = [] } = useQuery({
    queryKey: ["latest-posts"],
    queryFn: () => base44.entities.Post.filter({ status: "published" }, "-published_at", 4),
  });

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(createPageUrl("Directory") + `?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="bg-white">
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
            <Zap className="w-3 h-3" />
            Progressive Politics & Power Building
          </div>

          {/* Big headline */}
          <h1 className="font-black leading-[0.92] tracking-tight text-5xl sm:text-7xl md:text-8xl lg:text-[110px] uppercase">
            Fight.<br />
            <span className="text-[#12ccf7]">GAIN Power.</span><br />
            Change Everything.
          </h1>
          <div className="mt-6 max-w-xl space-y-1">
            <p className="text-white/80 text-base md:text-lg font-semibold leading-snug">
              Professional Community &amp; Resources to Win.
            </p>
            <p className="text-white/60 text-sm md:text-base leading-relaxed">
              Impact Democracy, Elections, and Advocacy. Our Community Runs Electoral, Legislative &amp; Judicial Campaigns.
            </p>
          </div>

          <div className="mt-8 md:mt-10 grid md:grid-cols-2 gap-8 items-end">
            <p className="text-white/60 text-base md:text-lg leading-relaxed max-w-md">
              GAIN Power is the progressive movement's hub — connecting campaigns, organizers, and vendors who share a commitment to democracy, equity, and winning.
            </p>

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

          {/* Stats bar */}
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
        </div>
      </section>

      {/* ── QUICK NAV TILES ── */}
      <section className="bg-black border-t border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4">
            {[
              { label: "Vendor Directory", sublabel: "Values-aligned orgs & services", page: "Directory", icon: ShoppingBag, accent: "#12ccf7" },
              { label: "Jobs", sublabel: "Careers in progressive politics", page: "Jobs", icon: Briefcase, accent: "#48f1d0" },
              { label: "Events", sublabel: "Trainings, convenings & fairs", page: "Events", icon: Calendar, accent: "#eb00b0" },
              { label: "Community", sublabel: "Voices from the movement", page: "Posts", icon: FileText, accent: "#ffaffc" },
            ].map((item, i) => (
              <Link
                key={item.page}
                to={createPageUrl(item.page)}
                className="group flex flex-col gap-3 p-6 md:p-8 border-r border-white/5 last:border-r-0 hover:bg-white/3 transition-colors"
                style={{ borderRight: i < 3 ? "1px solid rgba(255,255,255,0.05)" : "none" }}
              >
                <item.icon className="w-6 h-6" style={{ color: item.accent }} />
                <div>
                  <p className="text-white font-bold text-sm uppercase tracking-wide">{item.label}</p>
                  {item.sublabel && (
                    <p className="text-white/30 text-xs mt-0.5 leading-snug">{item.sublabel}</p>
                  )}
                  <div
                    className="mt-2 h-0.5 w-0 group-hover:w-8 transition-all duration-300"
                    style={{ backgroundColor: item.accent }}
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED STRIP ── */}
      <FeaturedStrip />

      {/* ── FEATURED ORGS ── */}
      {orgs.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20">
          <div className="flex items-end justify-between mb-8 border-b-2 border-black pb-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Campaign Marketplace</p>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Featured Vendors & Services</h2>
            </div>
            <Link
              to={createPageUrl("Directory")}
              className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors mb-1"
            >
              Browse All <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {orgs.map((org) => (
              <OrgCard key={org.id} org={org} />
            ))}
          </div>
        </section>
      )}

      {/* ── JOBS + EVENTS side by side ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20 grid md:grid-cols-2 gap-12">
        {/* Jobs */}
        {jobs.length > 0 && (
          <div>
            <div className="flex items-end justify-between mb-6 border-b-2 border-black pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Open Roles</p>
                <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Jobs</h2>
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
        )}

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

      {/* ── NEWSLETTERS ── */}
      <NewsletterFeed />

      {/* ── MARKETPLACE PROMO ── */}
      <section className="mt-20 bg-black text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-[500px] h-[300px] rounded-full bg-[#12ccf7] blur-[160px] opacity-10 pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-16 relative grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#12ccf7] mb-3">GAINPower Campaign Marketplace</p>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight leading-tight mb-4">
              Every product & service<br />your campaign needs —<br /><span className="text-[#12ccf7]">all in one place.</span>
            </h2>
            <p className="text-white/50 text-sm leading-relaxed max-w-md">
              Stop searching across dozens of sites. GAIN Power is the one-stop marketplace for progressive campaigns — find vendors, tools, software, consultants, creative services, and more, all values-aligned.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={createPageUrl("Directory")}>
                <Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-6 text-xs font-bold uppercase tracking-wider">
                  Browse the Marketplace
                </Button>
              </Link>
              <Link to={createPageUrl("Join")}>
                <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 rounded-full px-6 text-xs font-bold uppercase tracking-wider">
                  List Your Organization
                </Button>
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Political Consulting", count: "Strategists, GCs & managers" },
              { label: "Political Tech & Software", count: "CRMs, targeting & analytics" },
              { label: "Creative & Design", count: "Ads, mail, digital & video" },
              { label: "Field & Organizing", count: "Ground game & canvassing" },
              { label: "Fundraising Tools", count: "Digital, direct mail & events" },
              { label: "Research & Polling", count: "Surveys, focus groups & data" },
            ].map((cat) => (
              <Link
                key={cat.label}
                to={createPageUrl("Directory")}
                className="group p-4 border border-white/10 rounded-xl hover:border-[#12ccf7]/40 hover:bg-white/5 transition-all"
              >
                <p className="text-white text-xs font-bold">{cat.label}</p>
                <p className="text-white/30 text-[10px] mt-1">{cat.count}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── VALUES STRIP ── */}
      <section className="mt-20 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-3 gap-0 border border-black/10 rounded-2xl overflow-hidden">
            {[
              {
                color: "#12ccf7",
                label: "Pro-Democracy",
                image: "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?w=600&q=80&auto=format&fit=crop",
                text: "We believe in protecting the vote, expanding access, and building the democratic infrastructure movements need to thrive.",
              },
              {
                color: "#bffa30",
                label: "Values-Aligned",
                image: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=600&q=80&auto=format&fit=crop",
                text: "Every org in our directory is screened for alignment with progressive values — racial justice, climate action, gender equity, and more.",
              },
              {
                color: "#eb00b0",
                label: "Built to Win",
                image: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=600&q=80&auto=format&fit=crop",
                text: "From first-time candidates to national campaigns, GAIN Power connects you to the people, tools, and knowledge you need to succeed.",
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
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/30 mb-2">Ready?</p>
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tight text-white leading-tight">
              Find What<br />
              <span className="text-[#12ccf7]">You Need.</span>
            </h2>
            <p className="mt-4 text-white/40 text-sm max-w-sm leading-relaxed">
              Whether you're running for office, managing a campaign, or powering an advocacy effort — GAIN Power is the one-stop marketplace for every product and service you need to win.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link to={createPageUrl("Join")}>
              <Button className="bg-white text-black hover:bg-white/90 rounded-full px-8 py-6 text-sm font-bold uppercase tracking-wider">
                Join GAINPower
              </Button>
            </Link>
            <Link to={createPageUrl("Directory")}>
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 rounded-full px-8 py-6 text-sm font-bold uppercase tracking-wider">
                Browse Marketplace
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}