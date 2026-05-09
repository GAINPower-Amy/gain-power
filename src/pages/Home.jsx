import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageMeta from '@/components/shared/PageMeta';
import { Link } from 'react-router-dom';
import { Briefcase, Users, BookOpen, ArrowRight, PlayCircle, Star, Compass, Zap, Quote } from 'lucide-react';

export default function Home() {
  const { data: stories } = useQuery({
    queryKey: ['editorial_stories'],
    queryFn: () => base44.entities.EditorialStory.filter({ status: 'published' }, '-priority', 4),
    initialData: []
  });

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

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      <PageMeta title="GAIN Power | The Civic Talent Network" />
      
      {/* HERO SECTION */}
      <section className="bg-white border-b border-slate-200 pt-20 pb-24 text-center">
        <div className="max-w-[900px] mx-auto px-4 sm:px-6">
          <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tight leading-[1.1] mb-6">
            The modern ecosystem for <span className="text-[#144fd9]">democracy professionals.</span>
          </h1>
          <p className="text-xl text-slate-500 leading-relaxed mb-10 max-w-2xl mx-auto">
            Find high-impact jobs, connect with expert advisors, access strategic trainings, and build your career in progressive politics and advocacy.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/Jobs" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#144fd9] text-white rounded-full text-base font-bold hover:bg-blue-800 transition-all shadow-sm w-full sm:w-auto">
              <Briefcase className="w-5 h-5" /> Explore Jobs
            </Link>
            <Link to="/OfficeHours" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white border border-slate-200 text-slate-700 rounded-full text-base font-bold hover:bg-slate-50 transition-all shadow-sm w-full sm:w-auto">
              <Users className="w-5 h-5 text-emerald-500" /> Find an Advisor
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 space-y-24">
        
        {/* FEATURED JOBS */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-xl"><Briefcase className="w-6 h-6 text-blue-600" /></div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Featured Opportunities</h2>
            </div>
            <Link to="/Jobs" className="hidden sm:flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors">
              View Job Board <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(jobs.length > 0 ? jobs : [1, 2, 3, 4, 5, 6]).map((item, i) => {
              const isPlaceholder = typeof item === 'number';
              const job = isPlaceholder ? {
                id: i,
                title: "Senior Campaign Manager",
                org_name: "Progressive Victory Fund",
                location_text: "Washington, DC",
                compensation_range: "$80,000 - $100,000"
              } : item;

              return (
                <Link key={job.id} to={isPlaceholder ? "#" : `/job/${job.id}`} className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-md hover:border-blue-200 transition-all group">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden">
                      {job.org_logo ? <img src={job.org_logo} alt={job.org_name} className="w-full h-full object-cover" /> : <Briefcase className="w-6 h-6 text-slate-400" />}
                    </div>
                    {job.featured && <Star className="w-5 h-5 text-amber-400 fill-amber-400" />}
                  </div>
                  <h3 className="font-bold text-slate-900 text-lg mb-1 group-hover:text-blue-600 transition-colors line-clamp-1">{job.title}</h3>
                  <p className="text-slate-500 text-sm font-medium mb-4">{job.org_name}</p>
                  <div className="flex flex-col gap-2 text-xs text-slate-500">
                    <div className="flex items-center gap-2"><Compass className="w-4 h-4" /> {job.location_text || "Remote"}</div>
                    <div className="flex items-center gap-2"><Zap className="w-4 h-4" /> {job.compensation_range || "Salary negotiable"}</div>
                  </div>
                </Link>
              );
            })}
          </div>
          <Link to="/Jobs" className="sm:hidden mt-6 flex items-center justify-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors bg-blue-50 py-3 rounded-xl">
            View All Jobs <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

        {/* FEATURED ADVISORS */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-100 p-2 rounded-xl"><Users className="w-6 h-6 text-emerald-600" /></div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Expert Advisors</h2>
            </div>
            <Link to="/OfficeHours" className="hidden sm:flex items-center gap-1 text-sm font-semibold text-emerald-600 hover:text-emerald-800 transition-colors">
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
                <Link key={advisor.id} to={isPlaceholder ? "#" : `/advisor/${advisor.id}`} className="bg-white border border-slate-200 rounded-2xl p-6 hover:border-emerald-300 hover:shadow-md transition-all group flex flex-col h-full">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 rounded-full bg-slate-100 border border-slate-200 shrink-0 overflow-hidden">
                      {advisor.headshot ? (
                        <img src={advisor.headshot} alt={advisor.full_name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold text-lg">
                          {advisor.full_name?.[0]}
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 group-hover:text-emerald-600 transition-colors line-clamp-1">{advisor.full_name}</h3>
                      <p className="text-[11px] font-medium text-slate-500 line-clamp-1">{advisor.title}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {advisor.expertise_areas?.slice(0, 2).map(exp => (
                      <span key={exp} className="text-[10px] bg-slate-50 text-slate-600 px-2 py-1 rounded border border-slate-100">{exp}</span>
                    ))}
                  </div>
                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded ${advisor.advisor_type === "paid_coach" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
                      {advisor.advisor_type === "paid_coach" ? "Pro Coach" : "Free Advice"}
                    </span>
                    <span className="text-xs font-semibold text-emerald-600 group-hover:text-emerald-800 transition-colors flex items-center gap-1">
                      Book <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
          <Link to="/OfficeHours" className="sm:hidden mt-6 flex items-center justify-center gap-1 text-sm font-semibold text-emerald-600 hover:text-emerald-800 transition-colors bg-emerald-50 py-3 rounded-xl">
            Browse Office Hours <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

        {/* CORE PLATFORM AREAS */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900 rounded-3xl p-10 text-white relative overflow-hidden group">
            <div className="relative z-10">
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-6">
                <BookOpen className="w-6 h-6 text-pink-400" />
              </div>
              <h2 className="text-2xl font-bold mb-3">Learning Hub & Trainings</h2>
              <p className="text-slate-400 mb-8 max-w-sm">Access exclusive playbooks, webinars, and skill-building resources to level up your campaign expertise.</p>
              <Link to="/LearningDashboard" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-slate-900 rounded-full text-sm font-bold hover:bg-slate-100 transition-colors">
                Explore Trainings <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="bg-white border border-slate-200 rounded-3xl p-10 relative overflow-hidden group hover:border-slate-300 transition-colors">
            <div className="relative z-10">
              <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center mb-6">
                <Users className="w-6 h-6 text-indigo-600" />
              </div>
              <h2 className="text-2xl font-bold mb-3 text-slate-900">Ecosystem Directory</h2>
              <p className="text-slate-500 mb-8 max-w-sm">Discover and connect with progressive organizations, political vendors, and nonprofits across the country.</p>
              <Link to="/Directory" className="inline-flex items-center gap-2 px-6 py-3 bg-slate-100 text-slate-900 rounded-full text-sm font-bold hover:bg-slate-200 transition-colors">
                Search Directory <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ECOSYSTEM STORIES (Simplified) */}
        {stories.length > 0 && (
          <section className="border-t border-slate-200 pt-16">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="bg-purple-100 p-2 rounded-xl"><Quote className="w-6 h-6 text-purple-600" /></div>
                <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Ecosystem Intelligence</h2>
              </div>
              <Link to="/ThoughtLeadership" className="hidden sm:flex items-center gap-1 text-sm font-semibold text-purple-600 hover:text-purple-800 transition-colors">
                Read More <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {stories.slice(0, 3).map((story, i) => (
                <Link key={story.id || i} to="/ThoughtLeadership" className="group flex flex-col h-full">
                  <div className="aspect-[16/10] rounded-2xl overflow-hidden mb-5 bg-slate-100 border border-slate-200 relative">
                    {story.featured_image ? (
                      <img src={story.featured_image} alt={story.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400"><BookOpen className="w-8 h-8" /></div>
                    )}
                    {story.homepage_placement === 'lead_story' && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/20 transition-colors">
                        <PlayCircle className="w-12 h-12 text-white/90 shadow-sm" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <span className="inline-block text-purple-600 bg-purple-50 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider mb-3">{story.category || "Insight"}</span>
                    <h3 className="text-lg font-bold text-slate-900 leading-snug group-hover:text-purple-600 transition-colors mb-2">{story.title}</h3>
                    <p className="text-sm text-slate-500 line-clamp-2">{story.subtitle || story.body?.substring(0, 100)}</p>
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