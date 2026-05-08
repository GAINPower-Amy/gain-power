import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Users, BookOpen, Briefcase, Calendar } from 'lucide-react';

export default function FrontPageBelowFold({ stories, advisors = [] }) {
  return (
    <div className="space-y-16">
      
      {/* Featured Opportunities / Trainings / Advisors */}
      <section className="bg-white rounded-3xl p-8 md:p-12 border border-slate-200/60 shadow-sm relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row gap-12">
          <div className="max-w-lg">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold uppercase tracking-widest mb-6">
              <Briefcase className="w-3 h-3" /> Core Utility
            </span>
            <h2 className="text-3xl font-bold mb-4 tracking-tight text-slate-900">
              Accelerate your impact.
            </h2>
            <p className="text-slate-500 text-lg leading-relaxed mb-8">
              The GAIN Power platform connects you directly with the people, jobs, and knowledge necessary to win campaigns and build progressive power.
            </p>
            <div className="flex flex-wrap gap-2">
              {['Digital Strategy', 'Fundraising', 'Field Organizing', 'Campaign Management', 'Data Analytics', 'Communications'].map(skill => (
                <span key={skill} className="bg-slate-50 text-slate-600 border border-slate-200/60 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-slate-100 cursor-pointer transition-colors">
                  {skill}
                </span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
            <Link to="/Jobs" className="bg-slate-50 hover:bg-white border border-slate-200/60 p-6 rounded-2xl flex flex-col transition-all hover:shadow-md group">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Briefcase className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1">Career Center</h3>
              <p className="text-sm text-slate-500">Discover verified job openings across the progressive ecosystem.</p>
            </Link>
            <Link to="/LearningDashboard" className="bg-slate-50 hover:bg-white border border-slate-200/60 p-6 rounded-2xl flex flex-col transition-all hover:shadow-md group">
              <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <BookOpen className="w-6 h-6 text-pink-600" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1">Learning Hub</h3>
              <p className="text-sm text-slate-500">Access exclusive trainings, playbooks, and political skills.</p>
            </Link>
            <Link to="/OfficeHours" className="bg-slate-50 hover:bg-white border border-slate-200/60 p-6 rounded-2xl flex flex-col transition-all hover:shadow-md group">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1">Advisor Network</h3>
              <p className="text-sm text-slate-500">Book 1:1 sessions with experienced democracy professionals.</p>
            </Link>
            <Link to="/Events" className="bg-slate-50 hover:bg-white border border-slate-200/60 p-6 rounded-2xl flex flex-col transition-all hover:shadow-md group">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1">Industry Events</h3>
              <p className="text-sm text-slate-500">Join virtual and in-person events, career fairs, and networking.</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Advisors */}
      <section className="pt-8">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-slate-400" />
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Featured Advisors</h2>
          </div>
          <Link to="/OfficeHours" className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors">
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
              <Link key={advisor.id} to={isPlaceholder ? "#" : `/advisor/${advisor.id}`} className="block group">
                <div className="bg-white border border-slate-100 rounded-2xl p-5 hover:border-emerald-200 hover:shadow-md transition-all h-full flex flex-col">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-slate-100 shrink-0 overflow-hidden border border-slate-200">
                      {advisor.headshot ? (
                        <img src={advisor.headshot} alt={advisor.full_name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold">
                          {advisor.full_name?.[0]}
                        </div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-slate-900 group-hover:text-emerald-600 transition-colors line-clamp-1">{advisor.full_name}</h3>
                      <p className="text-[11px] font-medium text-slate-500 line-clamp-1">{advisor.title}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {advisor.expertise_areas?.slice(0, 2).map(exp => (
                      <span key={exp} className="text-[10px] bg-slate-50 text-slate-600 px-2 py-1 rounded-md border border-slate-100">{exp}</span>
                    ))}
                  </div>
                  <div className="mt-auto pt-4 border-t border-slate-50 flex items-center justify-between">
                    <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-md ${advisor.advisor_type === "paid_coach" ? "bg-amber-50 text-amber-700" : "bg-blue-50 text-blue-700"}`}>
                      {advisor.advisor_type === "paid_coach" ? "Pro Coach" : "Free Advice"}
                    </span>
                    <span className="text-xs font-semibold text-emerald-600 group-hover:text-emerald-800 transition-colors flex items-center gap-1">
                      Book <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Ecosystem Pulse & Stories */}
      <section className="pt-8">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-slate-400" />
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Ecosystem Pulse</h2>
          </div>
          <Link to="/ThoughtLeadership" className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors">
            View All Updates <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((_, i) => {
            const story = stories?.[i] || {
              title: i === 0 ? "The Rise of Relational Organizing" : i === 1 ? "Decoding Salary Benchmarks" : i === 2 ? "Data Directors in High Demand" : "How to Build a Vendor RFP",
              category: i === 0 ? "Strategy" : i === 1 ? "Career Path" : i === 2 ? "Hiring Trends" : "Best Practices",
              image: `https://images.unsplash.com/photo-${1500000000000 + i * 1000}?q=80&w=800&auto=format&fit=crop`,
              author: "Platform Team",
              date: "This Week"
            };
            return (
              <div key={i} className="group cursor-pointer flex flex-col h-full bg-white border border-slate-100 rounded-2xl p-4 hover:shadow-md hover:border-blue-100 transition-all">
                <div className="aspect-[4/3] rounded-xl overflow-hidden mb-4 bg-slate-100 border border-slate-100">
                  <img src={story.featured_image || story.image} alt={story.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="flex-1">
                  <span className="inline-block text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-2">{story.category}</span>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug group-hover:text-blue-600 transition-colors mb-2">{story.title}</h3>
                </div>
                <div className="mt-3 flex justify-between items-center text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                  <span>{story.author || "Editor"}</span>
                  <span>{story.date || "Recent"}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}