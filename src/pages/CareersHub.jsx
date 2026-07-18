import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import {
  Search, Briefcase, MapPin, ArrowRight, Building2, Bot, FileText,
  DollarSign, MessageCircle, TrendingUp, Smartphone, Sparkles
} from 'lucide-react';

export default function CareersHub() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const { data: featuredJobs = [], isLoading } = useQuery({
    queryKey: ['careersHubFeatured'],
    queryFn: () => base44.entities.Job.filter({ status: 'published', featured: true }, '-published_at', 6)
  });

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/Jobs${searchQuery.trim() ? `?q=${encodeURIComponent(searchQuery.trim())}` : ''}`);
  };

  const careerTools = [
    { icon: Bot, title: 'AI Career Agent', desc: 'Get matched with roles that fit your skills and values', path: '/CareerAgent', color: 'text-[#12ccf7] bg-[#12ccf7]/10' },
    { icon: FileText, title: 'AI Resume Review', desc: 'Instant AI-powered resume feedback', path: '/ResumeReview', color: 'text-[#144fd9] bg-[#144fd9]/10' },
    { icon: DollarSign, title: 'Salary Benchmarking', desc: 'Know your worth in the progressive space', path: '/SalaryBenchmarking', color: 'text-[#00bf63] bg-[#00bf63]/10' },
    { icon: MessageCircle, title: 'Interview Simulator', desc: 'Practice with AI-driven mock interviews', path: '/InterviewSimulator', color: 'text-[#eb00b0] bg-[#eb00b0]/10' },
    { icon: TrendingUp, title: 'Career Path Explorer', desc: 'Map your trajectory in democracy work', path: '/CareerPath', color: 'text-[#8ec800] bg-[#bffa30]/20' },
    { icon: Smartphone, title: 'Swipe Jobs', desc: 'Discover jobs on mobile, Tinder-style', path: '/MobileJobDiscover', color: 'text-[#12ccf7] bg-[#12ccf7]/10' }
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#12ccf7] via-[#12ccf7] to-[#144fd9] text-black">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1200&auto=format&fit=crop')", backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
          <div className="max-w-3xl">
            <span className="inline-block px-4 py-1.5 bg-black/10 backdrop-blur-sm rounded-full text-xs font-bold uppercase tracking-wider mb-6">Career Hub</span>
            <h1 className="text-4xl sm:text-6xl font-black uppercase leading-none mb-6">Find Your Next Professional Home</h1>
            <p className="text-lg sm:text-xl text-black/80 mb-8 max-w-2xl">The largest job board for progressive, Democratic, and pro-democracy professionals. Browse roles across campaigns, nonprofits, advocacy, consulting firms, and government.</p>
            <form onSubmit={handleSearch} className="flex gap-2 max-w-xl">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-black/40" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search jobs, organizations, keywords..."
                  className="w-full pl-12 pr-4 py-3.5 rounded-full border-0 bg-white shadow-lg text-black placeholder:text-black/40 focus:outline-none focus:ring-4 focus:ring-black/10"
                />
              </div>
              <Button type="submit" className="bg-black text-white hover:bg-black/80 rounded-full px-8">Search</Button>
            </form>
            <div className="flex flex-wrap gap-6 mt-8">
              <Link to="/Jobs" className="text-sm font-semibold text-black/70 hover:text-black">Browse All Jobs →</Link>
              <Link to="/JobProducts" className="text-sm font-semibold text-black/70 hover:text-black">Post a Job →</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black uppercase tracking-tight">Featured Jobs</h2>
            <p className="text-sm text-black/50 mt-1">Hand-picked opportunities from top progressive organizations</p>
          </div>
          <Link to="/Jobs"><Button variant="outline" className="rounded-full">View All <ArrowRight className="w-4 h-4" /></Button></Link>
        </div>
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <div key={i} className="h-40 bg-black/5 rounded-2xl animate-pulse" />)}
          </div>
        ) : featuredJobs.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {featuredJobs.map((job) => (
              <Link key={job.id} to={`/job/${job.slug || job.id}`} className="group block p-5 bg-white border border-black/10 rounded-2xl hover:border-[#12ccf7] hover:shadow-lg transition-all">
                <div className="flex items-start gap-3 mb-3">
                  {job.org_logo ? <img src={job.org_logo} alt="" className="w-10 h-10 rounded-lg object-cover" /> : <div className="w-10 h-10 rounded-lg bg-[#12ccf7]/10 flex items-center justify-center"><Building2 className="w-5 h-5 text-[#12ccf7]" /></div>}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm text-black group-hover:text-[#12ccf7] transition-colors line-clamp-1">{job.title}</h3>
                    <p className="text-xs text-black/50">{job.org_name}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-xs text-black/50">
                  {job.employment_type && <span className="px-2 py-0.5 bg-black/5 rounded-full capitalize">{job.employment_type.replace('_', ' ')}</span>}
                  {job.location_type && <span className="px-2 py-0.5 bg-black/5 rounded-full capitalize">{job.location_type.replace('_', ' ')}</span>}
                  {job.location_text && <span className="px-2 py-0.5 bg-black/5 rounded-full flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location_text}</span>}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-black/40">
            <Briefcase className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No featured jobs right now. <Link to="/Jobs" className="text-[#12ccf7] font-semibold">Browse all jobs →</Link></p>
          </div>
        )}
      </section>

      {/* Career Tools */}
      <section className="bg-black/5 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <span className="inline-block px-4 py-1.5 bg-[#12ccf7]/10 rounded-full text-xs font-bold uppercase tracking-wider mb-4 text-[#12ccf7]">Career Toolkit</span>
            <h2 className="text-2xl font-black uppercase tracking-tight">Everything You Need to Land the Job</h2>
            <p className="text-sm text-black/50 mt-2 max-w-xl mx-auto">AI-powered tools to help you find, apply, and win your next role.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {careerTools.map((tool) => (
              <Link key={tool.title} to={tool.path} className="group p-6 bg-white rounded-2xl border border-black/10 hover:border-[#12ccf7] hover:shadow-lg transition-all">
                <div className={`w-12 h-12 rounded-xl ${tool.color} flex items-center justify-center mb-4`}>
                  <tool.icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-black group-hover:text-[#12ccf7] transition-colors mb-1">{tool.title}</h3>
                <p className="text-sm text-black/50">{tool.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Employer CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 to-black rounded-3xl p-8 sm:p-12 text-white">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#12ccf7]/20 rounded-full blur-3xl" />
          <div className="relative max-w-xl">
            <Building2 className="w-10 h-10 text-[#12ccf7] mb-4" />
            <h2 className="text-2xl sm:text-3xl font-black uppercase mb-4">Hiring? Post a Job.</h2>
            <p className="text-white/70 mb-6">Reach 10,000+ progressive professionals. Post a single job or subscribe for unlimited postings.</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/JobProducts"><Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-8">Post a Job</Button></Link>
              <Link to="/RateSheet"><Button variant="outline" className="bg-transparent text-white border-white/30 hover:bg-white/10 rounded-full px-8">View Pricing</Button></Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}