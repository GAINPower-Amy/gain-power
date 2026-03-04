import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Search, ArrowRight, Building2, Briefcase, Calendar, FileText, Users, Zap, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import OrgCard from "../components/shared/OrgCard";
import JobCard from "../components/shared/JobCard";
import EventCard from "../components/shared/EventCard";
import PostCard from "../components/shared/PostCard";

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
      <section className="bg-black text-white relative overflow-hidden">
        {/* Grid texture overlay */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        {/* Color blobs */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-[#12ccf7] blur-[200px] opacity-15 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-[#12ccf7] blur-[180px] opacity-10 pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-20 pb-16 md:pt-28 md:pb-20">

          {/* Eyebrow */}
          <div className="inline-flex items-center gap-2 bg-[#12ccf7]/15 text-[#12ccf7] text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-8">
            <Zap className="w-3 h-3" />
            The Progressive Community &amp; Democracy Services
          </div>

          {/* Big headline */}
          <h1 className="font-black leading-[0.92] tracking-tight text-5xl sm:text-7xl md:text-8xl lg:text-[110px] uppercase">
            Find your<br />
            <span className="text-[#12ccf7]">People.</span><br />
            <span className="text-white/20">Your Power.</span>
          </h1>

          <div className="mt-8 md:mt-10 grid md:grid-cols-2 gap-8 items-end">
            <p className="text-white/50 text-base md:text-lg leading-relaxed max-w-md">
              The only values-aligned community and marketplace for progressive political professionals — find staff, consultants, strategists, technologists, creative freelancers, and content creators, all in one place.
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
                  className="w-full pl-12 pr-32 py-4 bg-white/5 border border-white/10 rounded-full text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#12ccf7]/50"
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
              { label: "Democracy Services", sublabel: "Staff, consultants, tech & creators", page: "Directory", icon: ShoppingBag, accent: "#12ccf7" },
              { label: "Find Jobs", sublabel: "Open roles across the ecosystem", page: "Jobs", icon: Briefcase, accent: "#48f1d0" },
              { label: "Events", sublabel: "Training, convenings & career fairs", page: "Events", icon: Calendar, accent: "#eb00b0" },
              { label: "Community", sublabel: "News, posts & perspectives", page: "Posts", icon: FileText, accent: "#ffaffc" },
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

      {/* ── FEATURED ORGS ── */}
      {orgs.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20">
          <div className="flex items-end justify-between mb-8 border-b-2 border-black pb-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Democracy Services</p>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Featured Consultants & Orgs</h2>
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

      {/* ── MARKETPLACE PROMO ── */}
      <section className="mt-20 bg-black text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-[500px] h-[300px] rounded-full bg-[#12ccf7] blur-[160px] opacity-10 pointer-events-none" />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-16 relative grid md:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#12ccf7] mb-3">GAINPower Democracy Services</p>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight leading-tight mb-4">
              The only values-aligned<br />democracy services directory<br /><span className="text-[#12ccf7]">in progressive politics.</span>
            </h2>
            <p className="text-white/50 text-sm leading-relaxed max-w-md">
              Campaigns, ballot measures, causes, and advocacy efforts need people they can trust. Find full-time staff, political consultants, strategists, technology vendors, creative freelancers, content creators, and field organizers — all values-aligned, all in one place.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={createPageUrl("Directory")}>
                <Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-6 text-xs font-bold uppercase tracking-wider">
                  Browse Democracy Services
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
              { label: "Political Consulting", count: "Find strategists & GCs" },
              { label: "Political Tech & Data", count: "CRMs, targeting & analytics" },
              { label: "Creative & Media", count: "Ads, design & content" },
              { label: "Field & Organizing", count: "Ground game & canvassing" },
              { label: "Fundraising", count: "Digital, direct mail & events" },
              { label: "Legal & Compliance", count: "FEC, ethics & filing" },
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

      {/* ── MISSION STRIP ── */}
      <section className="mt-20 border-y border-black/8 bg-black/[0.02]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 md:py-16 grid md:grid-cols-3 gap-10">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#12ccf7] mb-3">Our Mission</p>
            <p className="text-sm leading-relaxed text-black/70">
              We diversify, demystify, and democratize democracy work — connecting progressive political professionals with the staff, consultants, technology, and creative talent they need to win.
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#48f1d0] mb-3">Who We Serve</p>
            <p className="text-sm leading-relaxed text-black/70">
              Campaign managers, field organizers, political strategists, creative freelancers, content creators, technologists, pollsters, fundraisers, and emerging progressive talent — across every role in the ecosystem.
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#eb00b0] mb-3">What Makes Us Unique</p>
            <p className="text-sm leading-relaxed text-black/70">
              The only platform where you can find full-time staff, hire a consultant, source a vendor, or discover a freelance creator — all values-aligned, all under one roof, across all 50 states.
            </p>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="mt-24 bg-black">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-20 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/30 mb-2">Ready?</p>
            <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tight text-white leading-tight">
              Join the<br />
              <span className="text-[#12ccf7]">Movement.</span>
            </h2>
            <p className="mt-4 text-white/40 text-sm max-w-sm leading-relaxed">
              Whether you're a campaign professional, a creative freelancer, a political tech founder, or an organization looking for talent — GAIN Power is your home base for progressive politics.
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
                Browse Directory
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}