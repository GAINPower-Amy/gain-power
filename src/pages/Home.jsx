import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageMeta from '@/components/shared/PageMeta';
import FeaturedStrip from '@/components/home/FeaturedStrip';
import FeaturedOrganizationsCarousel from '@/components/home/FeaturedOrganizationsCarousel';
import NewsletterFeed from '@/components/home/NewsletterFeed';
import { ArrowRight, Calendar, MapPin, Briefcase, BookOpen } from 'lucide-react';
import moment from 'moment';

export default function Home() {
  const { data: latestPosts = [] } = useQuery({
    queryKey: ['latest-posts-home'],
    queryFn: async () => {
      try {
        return await base44.entities.Post.filter({ status: 'published' }, '-created_date', 4);
      } catch (err) {
        // Fallback to ThoughtLeadership if Post entity isn't what we want
        return await base44.entities.ThoughtLeadership.filter({ status: 'published' }, '-published_at', 4);
      }
    },
  });

  const { data: events = [] } = useQuery({
    queryKey: ['upcoming-events-home'],
    queryFn: async () => {
      try {
        return await base44.entities.Event.filter({ status: 'published' }, 'start_datetime', 4);
      } catch (err) {
        return [];
      }
    },
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ['latest-jobs-home'],
    queryFn: async () => {
      try {
        return await base44.entities.Job.filter({ status: 'published' }, '-published_at', 4);
      } catch (err) {
        return [];
      }
    },
  });

  return (
    <div className="bg-white min-h-screen pb-0">
      <PageMeta title="GAIN Power | The Civic Talent Network" />
      
      {/* 1. HERO SECTION */}
      <section className="relative bg-black text-white py-32 overflow-hidden">
        {/* Background image based on screenshot */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://media.base44.com/images/public/698df6f8e4033c78a98bc691/201ac1036_BASE44GAINPOWERAPPcovermockup.png" 
            alt="Hero Background" 
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
          <p className="text-[#12ccf7] text-xs font-bold uppercase tracking-[0.2em] mb-4">A Professional Network for Pro-Democracy Leaders</p>
          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-[1] mb-6 max-w-3xl uppercase">
            Organize.<br/>Mobilize. Win.<br/><span className="text-[#12ccf7]">Gain Power.</span>
          </h1>
          <p className="text-lg text-white/80 max-w-2xl mb-8 leading-relaxed font-medium">
            GAIN Power is a networking platform for progressive professionals. We connect talent, organizations, and campaigns to build political power and win elections.
          </p>

          <div className="flex bg-white/10 p-2 rounded-full max-w-2xl mb-16 backdrop-blur-sm border border-white/20">
            <input 
              type="text" 
              placeholder="Search jobs, organizations, people..." 
              className="flex-1 bg-transparent text-white px-4 outline-none placeholder:text-white/50"
            />
            <Link to="/Directory" className="bg-[#12ccf7] text-black px-6 py-3 rounded-full font-bold text-sm uppercase tracking-wider hover:bg-[#bffa30] transition-colors">
              Search
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-8 border-t border-white/20">
            <div>
              <p className="text-4xl font-black text-[#12ccf7] mb-1">195K+</p>
              <p className="text-xs font-bold uppercase tracking-wider text-white/70">Members</p>
              <p className="text-[10px] text-white/40 mt-1">Progressive professionals</p>
            </div>
            <div>
              <p className="text-4xl font-black text-[#bffa30] mb-1">6,000+</p>
              <p className="text-xs font-bold uppercase tracking-wider text-white/70">Organizations</p>
              <p className="text-[10px] text-white/40 mt-1">Campaigns and nonprofits</p>
            </div>
            <div>
              <p className="text-4xl font-black text-[#48f1d0] mb-1">50</p>
              <p className="text-xs font-bold uppercase tracking-wider text-white/70">Communities</p>
              <p className="text-[10px] text-white/40 mt-1">State & Issue specific networks</p>
            </div>
            <div>
              <p className="text-4xl font-black text-[#eb00b0] mb-1">32K+</p>
              <p className="text-xs font-bold uppercase tracking-wider text-white/70">Jobs Posted</p>
              <p className="text-[10px] text-white/40 mt-1">All-time career opportunities</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED STRIP */}
      <FeaturedStrip />

      {/* 3. FEATURED ORGANIZATIONS */}
      <FeaturedOrganizationsCarousel />

      {/* 4. JOBS AND EVENTS COLUMNS */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20">
        <div className="grid md:grid-cols-2 gap-12">
          
          {/* JOBS COLUMN */}
          <div>
            <div className="flex items-end justify-between mb-6 border-b-2 border-black pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Career Center</p>
                <h2 className="text-2xl font-black uppercase tracking-tight">Jobs</h2>
              </div>
              <Link to="/Jobs" className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#12ccf7] hover:text-black transition-colors mb-1">
                All Jobs <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            
            <div className="space-y-4">
              {jobs.map((job) => (
                <Link key={job.id} to={`/job/${job.id}`} className="flex items-start gap-4 p-4 border border-black/10 rounded-xl hover:border-[#12ccf7]/50 hover:shadow-md transition-all">
                  <div className="w-12 h-12 bg-black/5 rounded-lg flex items-center justify-center shrink-0 border border-black/5 overflow-hidden">
                    {job.org_logo ? <img src={job.org_logo} alt={job.org_name} className="w-full h-full object-cover" /> : <Briefcase className="w-6 h-6 text-black/20" />}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm leading-snug hover:text-[#144fd9] transition-colors">{job.title}</h3>
                    <p className="text-xs text-black/60 font-medium mt-1">{job.org_name}</p>
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-black/40 uppercase tracking-wider font-bold">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location_text || 'Remote'}</span>
                    </div>
                  </div>
                </Link>
              ))}
              {jobs.length === 0 && (
                <div className="text-sm text-black/50 p-4 border border-black/5 rounded-xl bg-black/5">No recent jobs available.</div>
              )}
            </div>
          </div>

          {/* EVENTS COLUMN */}
          <div>
            <div className="flex items-end justify-between mb-6 border-b-2 border-black pb-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Community Calendar</p>
                <h2 className="text-2xl font-black uppercase tracking-tight">Events</h2>
              </div>
              <Link to="/Events" className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#eb00b0] hover:text-black transition-colors mb-1">
                All Events <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="space-y-4">
              {events.map((event) => (
                <Link key={event.id} to={`/EventDetail?id=${event.id}`} className="flex items-start gap-4 p-4 border border-black/10 rounded-xl hover:border-[#eb00b0]/50 hover:shadow-md transition-all">
                  <div className="w-12 h-12 bg-[#eb00b0]/10 text-[#eb00b0] rounded-lg flex flex-col items-center justify-center shrink-0 border border-[#eb00b0]/20">
                    <span className="text-[10px] font-bold uppercase">{moment(event.start_datetime).format('MMM')}</span>
                    <span className="text-lg font-black leading-none">{moment(event.start_datetime).format('D')}</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-sm leading-snug hover:text-[#eb00b0] transition-colors line-clamp-2">{event.title}</h3>
                    <p className="text-xs text-black/60 font-medium mt-1">{event.org_name || 'GAIN Power'}</p>
                    <div className="flex items-center gap-3 mt-2 text-[10px] text-black/40 uppercase tracking-wider font-bold">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {moment(event.start_datetime).format('h:mm A')}</span>
                    </div>
                  </div>
                </Link>
              ))}
              {events.length === 0 && (
                <div className="text-sm text-black/50 p-4 border border-black/5 rounded-xl bg-black/5">No upcoming events available.</div>
              )}
            </div>
          </div>

        </div>
      </section>

      {/* 5. LATEST POSTS */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20">
        <div className="flex items-end justify-between mb-8 border-b-2 border-black pb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">From The Community</p>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Latest Posts</h2>
          </div>
          <Link to="/Posts" className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors mb-1">
            View All <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {latestPosts.map((post) => (
            <Link key={post.id} to={`/PostDetail?id=${post.id}`} className="group flex flex-col h-full bg-white border border-black/10 rounded-xl overflow-hidden hover:border-[#12ccf7]/50 hover:shadow-lg transition-all">
              {post.featured_image ? (
                <div className="aspect-[16/9] overflow-hidden bg-black/5">
                  <img src={post.featured_image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
              ) : (
                <div className="aspect-[16/9] bg-gradient-to-br from-black/5 to-black/10 flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-black/20" />
                </div>
              )}
              <div className="p-4 flex-1 flex flex-col">
                <h3 className="font-bold text-sm leading-snug line-clamp-3 group-hover:text-[#144fd9] transition-colors mb-3">{post.title}</h3>
                <div className="mt-auto pt-3 border-t border-black/5 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-black/40 uppercase tracking-wider">
                    {post.created_date ? moment(post.created_date).fromNow() : ''}
                  </span>
                  <ArrowRight className="w-4 h-4 text-black/20 group-hover:text-[#12ccf7] transition-colors" />
                </div>
              </div>
            </Link>
          ))}
          {latestPosts.length === 0 && (
            <div className="col-span-4 text-sm text-black/50 p-8 border border-black/5 rounded-xl bg-black/5 text-center">No posts available.</div>
          )}
        </div>
      </section>

      {/* 6. NEWSLETTERS */}
      <NewsletterFeed />

      {/* 7. BUILD YOUR SKILLS BANNER */}
      <section className="bg-black text-white mt-24 py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-[#bffa30] text-xs font-bold uppercase tracking-[0.2em] mb-4">Level Up Your Career</p>
              <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight leading-[1.1] mb-6">
                Build Your Skills.<br/>Expand Your Impact.
              </h2>
              <p className="text-white/70 mb-8 leading-relaxed max-w-md">
                Access premium political campaign trainings, strategic playbooks, and exclusive mentorship from top industry veterans.
              </p>
              <div className="flex gap-4">
                <Link to="/LearningDashboard" className="bg-[#bffa30] text-black px-8 py-3.5 rounded-full font-black text-sm uppercase tracking-wider hover:bg-white transition-colors">
                  View Trainings
                </Link>
                <Link to="/OfficeHours" className="bg-transparent border border-white/20 text-white px-8 py-3.5 rounded-full font-bold text-sm uppercase tracking-wider hover:bg-white/10 transition-colors">
                  Find a Mentor
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors cursor-pointer">
                <h3 className="font-bold text-lg mb-2 text-[#12ccf7]">Strategic Playbooks</h3>
                <p className="text-xs text-white/50 leading-relaxed">Download guides and templates from winning campaigns.</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors cursor-pointer">
                <h3 className="font-bold text-lg mb-2 text-[#eb00b0]">Video Courses</h3>
                <p className="text-xs text-white/50 leading-relaxed">Learn at your own pace with expert-led training sessions.</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors cursor-pointer">
                <h3 className="font-bold text-lg mb-2 text-[#48f1d0]">Live Workshops</h3>
                <p className="text-xs text-white/50 leading-relaxed">Join interactive sessions with industry leaders.</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors cursor-pointer">
                <h3 className="font-bold text-lg mb-2 text-[#ffaffc]">1:1 Coaching</h3>
                <p className="text-xs text-white/50 leading-relaxed">Get personalized advice for your career path.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. STRONGER EMPLOYERS BANNER */}
      <section className="bg-[#12ccf7] py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <p className="text-black/60 text-xs font-bold uppercase tracking-[0.2em] mb-2">For Organizations & Campaigns</p>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-black mb-4">
              Stronger Employers. Stronger Campaigns.
            </h2>
            <p className="text-black/80 font-medium max-w-2xl">
              Post jobs, find vetted vendors, connect with top talent, and build your organization's brand on GAIN Power.
            </p>
          </div>
          <Link to="/Directory" className="bg-black text-white px-8 py-4 rounded-full font-black text-sm uppercase tracking-wider hover:bg-black/80 transition-colors whitespace-nowrap shadow-lg">
            Create Org Profile
          </Link>
        </div>
      </section>
    </div>
  );
}