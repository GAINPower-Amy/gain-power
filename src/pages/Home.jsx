import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Search, ArrowRight, Building2, Briefcase, Calendar, FileText, Users, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import OrgCard from "../components/shared/OrgCard";
import JobCard from "../components/shared/JobCard";
import EventCard from "../components/shared/EventCard";
import PostCard from "../components/shared/PostCard";
import SectionHeader from "../components/shared/SectionHeader";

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

  const stats = [
    { label: "Organizations", value: "200+", icon: Building2 },
    { label: "Job Listings", value: "50+", icon: Briefcase },
    { label: "Events", value: "30+", icon: Calendar },
    { label: "Members", value: "500+", icon: Users },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-black text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-[#12ccf7] blur-[120px]" />
          <div className="absolute bottom-10 right-20 w-80 h-80 rounded-full bg-[#eb00b0] blur-[120px]" />
          <div className="absolute top-40 right-40 w-48 h-48 rounded-full bg-[#bffa30] blur-[100px]" />
        </div>
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-24 md:py-36 text-center">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-white/50 mb-4">
            The Progressive Power Network
          </p>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05]">
            Build power.
            <br />
            <span className="text-[#12ccf7]">Together.</span>
          </h1>
          <p className="text-white/50 text-base md:text-lg max-w-xl mx-auto mt-6 leading-relaxed">
            The directory and community for Democratic and progressive campaigns, causes, and the organizations that power them.
          </p>

          <form onSubmit={handleSearch} className="mt-10 max-w-lg mx-auto">
            <div className="relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search organizations, services, jobs..."
                className="w-full pl-14 pr-5 py-4 bg-white/10 border border-white/10 rounded-full text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-white/30 backdrop-blur-sm"
              />
              <Button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white text-black hover:bg-white/90 rounded-full px-5 text-sm font-medium"
              >
                Search
              </Button>
            </div>
          </form>

          <div className="flex flex-wrap justify-center gap-6 md:gap-10 mt-14">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl md:text-3xl font-bold">{stat.value}</p>
                <p className="text-xs text-white/40 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Browse Directory", page: "Directory", icon: Building2, color: "#12ccf7" },
            { label: "Find Jobs", page: "Jobs", icon: Briefcase, color: "#bffa30" },
            { label: "Upcoming Events", page: "Events", icon: Calendar, color: "#eb00b0" },
            { label: "Latest Posts", page: "Posts", icon: FileText, color: "#48f1d0" },
          ].map((item) => (
            <Link
              key={item.page}
              to={createPageUrl(item.page)}
              className="group bg-white border border-black/8 rounded-xl p-4 flex items-center gap-3 hover:border-black/20 hover:shadow-md transition-all"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: item.color + "15" }}
              >
                <item.icon className="w-5 h-5" style={{ color: item.color }} />
              </div>
              <span className="text-sm font-medium">{item.label}</span>
              <ChevronRight className="w-4 h-4 ml-auto text-black/20 group-hover:text-black/40" />
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Organizations */}
      {orgs.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-20">
          <SectionHeader
            title="Featured Organizations"
            subtitle="Leading organizations in the progressive ecosystem"
            linkPage="Directory"
            linkLabel="View Directory"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {orgs.map((org) => (
              <OrgCard key={org.id} org={org} />
            ))}
          </div>
        </section>
      )}

      {/* Latest Jobs */}
      {jobs.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-20">
          <SectionHeader
            title="Latest Jobs"
            subtitle="Career opportunities in progressive politics"
            linkPage="Jobs"
            linkLabel="View All Jobs"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </section>
      )}

      {/* Upcoming Events */}
      {events.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-20">
          <SectionHeader
            title="Upcoming Events"
            subtitle="Conferences, meetups, and training sessions"
            linkPage="Events"
            linkLabel="View All Events"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {events.map((ev) => (
              <EventCard key={ev.id} event={ev} />
            ))}
          </div>
        </section>
      )}

      {/* Latest Posts */}
      {posts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-20">
          <SectionHeader
            title="Latest Posts"
            subtitle="News and updates from the community"
            linkPage="Posts"
            linkLabel="View All Posts"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 mt-24 mb-8">
        <div className="bg-black rounded-3xl p-10 md:p-16 text-center text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 rounded-full bg-[#12ccf7] blur-[120px] opacity-15" />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-[#eb00b0] blur-[120px] opacity-10" />
          <div className="relative">
            <h2 className="text-3xl md:text-4xl font-bold">Join the Movement</h2>
            <p className="text-white/50 mt-3 max-w-md mx-auto">
              Whether you're looking to hire, get hired, or grow your organization — GAINPower connects you.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
              <Link to={createPageUrl("Join")}>
                <Button className="bg-white text-black hover:bg-white/90 rounded-full px-8 py-5 font-medium">
                  Join GAINPower
                </Button>
              </Link>
              <Link to={createPageUrl("Directory")}>
                <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 rounded-full px-8 py-5 font-medium">
                  Browse Directory
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}