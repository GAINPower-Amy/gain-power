import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Users, BookOpen, Briefcase, Calendar } from 'lucide-react';

export default function FrontPageBelowFold({ stories }) {
  return (
    <div className="space-y-20">
      
      {/* Trending Skills + Career Paths */}
      <section className="bg-slate-900 rounded-3xl p-8 md:p-12 text-white relative overflow-hidden shadow-2xl border border-slate-800">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 text-white/5 pointer-events-none">
          <Compass className="w-96 h-96" />
        </div>
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white text-[10px] font-bold uppercase tracking-widest mb-6 border border-white/10">
              <Compass className="w-3 h-3" /> Career Intelligence
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight text-white">
              Navigate the Ecosystem
            </h2>
            <p className="text-slate-400 text-lg leading-relaxed mb-8">
              Track in-demand skills across progressive organizations. Connect with expert advisors, explore curated resources, and find your next high-impact role.
            </p>
            <div className="flex flex-wrap gap-2 mb-8 lg:mb-0">
              {['Digital Strategy', 'Fundraising', 'Field Organizing', 'Campaign Management', 'Data Analytics', 'Communications', 'Hill Jobs'].map(skill => (
                <span key={skill} className="bg-white/5 text-slate-300 border border-white/10 px-4 py-2 rounded-lg text-xs font-medium hover:bg-white/10 cursor-pointer transition-colors">
                  {skill}
                </span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full lg:w-auto shrink-0">
            <Link to="/Jobs" className="bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 p-6 rounded-2xl flex flex-col items-center justify-center text-center transition-all hover:scale-[1.02]">
              <Briefcase className="w-6 h-6 text-blue-400 mb-3" />
              <span className="font-medium text-sm text-slate-200">Find Jobs</span>
            </Link>
            <Link to="/LearningDashboard" className="bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 p-6 rounded-2xl flex flex-col items-center justify-center text-center transition-all hover:scale-[1.02]">
              <BookOpen className="w-6 h-6 text-pink-400 mb-3" />
              <span className="font-medium text-sm text-slate-200">Trainings</span>
            </Link>
            <Link to="/OfficeHours" className="bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 p-6 rounded-2xl flex flex-col items-center justify-center text-center transition-all hover:scale-[1.02]">
              <Users className="w-6 h-6 text-emerald-400 mb-3" />
              <span className="font-medium text-sm text-slate-200">Office Hours</span>
            </Link>
            <Link to="/Events" className="bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 p-6 rounded-2xl flex flex-col items-center justify-center text-center transition-all hover:scale-[1.02]">
              <Calendar className="w-6 h-6 text-purple-400 mb-3" />
              <span className="font-medium text-sm text-slate-200">Events</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Today in Democracy Careers (Secondary Stories) */}
      <section>
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200">
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Latest Insights</h2>
          <Link to="/ThoughtLeadership" className="text-sm font-medium text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors">
            View Directory <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {[1, 2, 3].map((_, i) => {
            const story = stories?.[i] || {
              title: i === 0 ? "The Rise of Relational Organizing: Why It's Working" : i === 1 ? "Decoding Salary Benchmarks for the 2026 Cycle" : "Why Data Directors Are In High Demand This Month",
              category: i === 0 ? "Strategy" : i === 1 ? "Career Path" : "Hiring Trends",
              image: `https://images.unsplash.com/photo-${1500000000000 + i * 1000}?q=80&w=800&auto=format&fit=crop`,
              author: "Staff Writer",
              date: "Today"
            };
            return (
              <div key={i} className="group cursor-pointer flex flex-col h-full">
                <div className="aspect-[16/10] rounded-xl overflow-hidden mb-4 bg-slate-100 border border-slate-100">
                  <img src={story.featured_image || story.image} alt={story.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="flex-1">
                  <span className="inline-block text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-2">{story.category}</span>
                  <h3 className="text-lg font-semibold text-slate-900 leading-snug group-hover:text-blue-600 transition-colors mb-2">{story.title}</h3>
                </div>
                <div className="mt-3 flex justify-between items-center text-xs text-slate-400 font-medium">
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