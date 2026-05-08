import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageMeta from '@/components/shared/PageMeta';
import { Link } from 'react-router-dom';
import { Briefcase, Users, BookOpen, ArrowRight, PlayCircle, Star, Compass, Zap, Quote, Calendar } from 'lucide-react';

export default function Home() {
  const { data: advisors } = useQuery({
    queryKey: ['featured_advisors'],
    queryFn: () => base44.entities.AdvisorProfile.filter({ status: 'approved' }, '-created_date', 4),
    initialData: []
  });

  const { data: jobs } = useQuery({
    queryKey: ['featured_jobs'],
    queryFn: () => base44.entities.Job.filter({ status: 'published' }, '-published_at', 6),
    initialData: []
  });

  const { data: stories } = useQuery({
    queryKey: ['editorial_stories'],
    queryFn: () => base44.entities.EditorialStory.filter({ status: 'published' }, '-priority', 3),
    initialData: []
  });

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      <PageMeta title="GAIN Power | The Civic Talent Network" />
      
      {/* CLEAN HERO */}
      <section className="bg-white border-b border-slate-200 pt-20 pb-24 text-center">
        <div className="max-w-[900px] mx-auto px-4 sm:px-6">
          <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tight leading-[1.1] mb-6">
            The Professional Platform for <br className="hidden md:block" />Democracy Careers
          </h1>
          <p className="text-xl text-slate-500 leading-relaxed mb-10 max-w-2xl mx-auto">
            Find high-impact jobs, connect with expert advisors, access strategic trainings, and build your career in progressive politics and advocacy.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/Jobs" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-blue-600 text-white rounded-lg text-lg font-bold hover:bg-blue-700 transition-colors shadow-sm w-full sm:w-auto">
              <Briefcase className="w-5 h-5" /> Find Jobs
            </Link>
            <Link to="/OfficeHours" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white border border-slate-200 text-slate-800 rounded-lg text-lg font-bold hover:bg-slate-50 transition-colors shadow-sm w-full sm:w-auto">
              <Users className="w-5 h-5 text-emerald-500" /> Explore Advisors
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-24">
        
        {/* FEATURED JOBS */}
        <section>
          <div className="flex items-center justify-between mb-8 border-b border-slate-200 pb-4">
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-6 h-6 text-blue-600" /> Featured Opportunities
            </h2>
            <Link to="/Jobs" className="text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1">
              View All Jobs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(jobs.length > 0 ? jobs : [1, 2, 3, 4, 5, 6]).map((item, i) => {
              const isPlaceholder = typeof item === 'number';
              const job = isPlaceholder ? {
                id: i,
                title: "Campaign Manager",
                org_name: "Progressive Victory Fund",
                location_text: "Washington, DC",
                compensation_range: "$80k - $100k"
              } : item;

              return (
                <Link key={job.id} to={isPlaceholder ? "#" : `/job/${job.id}`} className="bg-white border border-slate-200 rounded-xl p-6 hover:shadow-lg transition-all group flex flex-col h-full">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
                      {job.org_logo ? <img src={job.org_logo} alt={job.org_name} className="w-full h-full object-cover" /> : <Briefcase className="w-6 h-6 text-slate-400" />}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">{job.title}</h3>
                      <p className="text-sm text-slate-500 line-clamp-1">{job.org_name}</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 text-sm text-slate-600 mt-auto">
                    <div>📍 {job.location_text || "Remote"}</div>
                    <div>💵 {job.compensation_range || "Salary details available"}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* FEATURED ADVISORS & OFFICE HOURS */}
        <section>
          <div className="flex items-center justify-between mb-8 border-b border-slate-200 pb-4">
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-6 h-6 text-emerald-600" /> Connect with Advisors
            </h2>
            <Link to="/OfficeHours" className="text-sm font-bold text-emerald-600 hover:text-emerald-800 flex items-center gap-1">
              Browse Office Hours <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {(advisors.length > 0 ? advisors : [1, 2, 3, 4]).map((adv, i) => {
              const isPlaceholder = typeof adv === 'number';
              const advisor = isPlaceholder ? {
                id: i,
                full_name: `Advisor ${i}`,
                title: "Senior Director",
                organization: "Progressive Org",
                expertise_areas: ["Organizing", "Digital"],
                advisor_type: i % 2 === 0 ? "paid_coach" : "free_advice"
              } : adv;

              return (
                <Link key={advisor.id} to={isPlaceholder ? "#" : `/advisor/${advisor.id}`} className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-lg transition-all group flex flex-col h-full">
                  <div className="flex flex-col items-center text-center mb-4">
                    <div className="w-20 h-20 rounded-full bg-slate-100 border border-slate-200 mb-3 overflow-hidden">
                      {advisor.headshot ? (
                        <img src={advisor.headshot} alt={advisor.full_name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold text-xl">
                          {advisor.full_name?.[0]}
                        </div>
                      )}
                    </div>
                    <h3 className="font-bold text-slate-900 group-hover:text-emerald-600 transition-colors line-clamp-1">{advisor.full_name}</h3>
                    <p className="text-xs text-slate-500 line-clamp-1">{advisor.title}</p>
                    <p className="text-xs text-slate-400 line-clamp-1">{advisor.organization}</p>
                  </div>
                  
                  <div className="mt-auto pt-4 border-t border-slate-100 flex flex-col gap-2">
                    <span className={`text-[10px] font-bold uppercase text-center px-2 py-1 rounded ${advisor.advisor_type === "paid_coach" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                      {advisor.advisor_type === "paid_coach" ? "Pro Coach" : "Free Career Advice"}
                    </span>
                    <span className="text-sm font-bold text-emerald-600 group-hover:text-emerald-800 text-center transition-colors">
                      Book Session
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* TRAININGS & RESOURCES */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-slate-900 rounded-2xl p-10 text-white relative overflow-hidden group">
            <BookOpen className="w-12 h-12 text-pink-400 mb-6" />
            <h2 className="text-3xl font-bold mb-4">Trainings & Learning</h2>
            <p className="text-slate-300 mb-8 text-lg">Access exclusive playbooks, webinars, and skill-building resources to level up your campaign expertise.</p>
            <Link to="/LearningDashboard" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-slate-900 rounded-lg font-bold hover:bg-slate-100 transition-colors">
              Explore Trainings <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-10 relative overflow-hidden group shadow-sm">
            <Calendar className="w-12 h-12 text-purple-600 mb-6" />
            <h2 className="text-3xl font-bold mb-4 text-slate-900">Events & Networking</h2>
            <p className="text-slate-500 mb-8 text-lg">Join virtual and in-person events, career fairs, and connect with progressive organizations across the country.</p>
            <Link to="/Events" className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-lg font-bold hover:bg-slate-800 transition-colors">
              View Calendar <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
        </section>

        {/* COMMUNITY HIGHLIGHTS / STORIES */}
        {stories.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-8 border-b border-slate-200 pb-4">
              <h2 className="text-2xl font-bold text-slate-900">Ecosystem Highlights</h2>
              <Link to="/ThoughtLeadership" className="text-sm font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1">
                Read More <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {stories.map((story, i) => (
                <Link key={story.id || i} to="/ThoughtLeadership" className="group flex flex-col h-full bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg transition-all">
                  {story.featured_image && (
                    <div className="aspect-[16/9] bg-slate-100 overflow-hidden relative">
                      <img src={story.featured_image} alt={story.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      {story.homepage_placement === 'lead_story' && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors">
                          <PlayCircle className="w-12 h-12 text-white" />
                        </div>
                      )}
                    </div>
                  )}
                  <div className="p-6 flex-1 flex flex-col">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{story.category || "Highlight"}</span>
                    <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">{story.title}</h3>
                    <p className="text-sm text-slate-600 line-clamp-2 mb-4">{story.subtitle || story.body?.substring(0, 150)}</p>
                    <div className="mt-auto text-xs text-slate-400 font-medium">
                      {story.author || "GAIN Power"}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}