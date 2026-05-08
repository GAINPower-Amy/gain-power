import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Users, BookOpen, Briefcase, Calendar } from 'lucide-react';

export default function FrontPageBelowFold({ stories }) {
  return (
    <div className="space-y-20">
      
      {/* Trending Skills + Career Paths */}
      <section className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[2rem] p-8 md:p-12 text-white relative overflow-hidden shadow-lg border border-slate-700/50">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 text-white/5 pointer-events-none">
          <Compass className="w-96 h-96" />
        </div>
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold tracking-wider mb-6 border border-white/10">
              <Compass className="w-3 h-3" /> Career Intelligence
            </span>
            <h2 className="text-3xl md:text-4xl font-black mb-5 tracking-tight text-white">
              Navigate the Ecosystem
            </h2>
            <p className="text-slate-300 text-lg leading-relaxed mb-8">
              Track in-demand skills across progressive organizations. Connect with expert advisors, explore curated resources, and find your next high-impact role.
            </p>
            <div className="flex flex-wrap gap-2 mb-8 lg:mb-0">
              {['Digital Strategy', 'Fundraising', 'Field Organizing', 'Campaign Management', 'Data Analytics', 'Communications', 'Hill Jobs'].map(skill => (
                <span key={skill} className="bg-white/5 text-slate-200 border border-white/10 px-4 py-2 rounded-xl text-sm font-medium hover:bg-white/10 cursor-pointer transition-colors">
                  {skill}
                </span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full lg:w-auto shrink-0">
            <Link to="/Jobs" className="bg-white/5 hover:bg-white/10 border border-white/10 p-5 rounded-2xl flex flex-col items-center justify-center text-center transition-all hover:scale-[1.02]">
              <Briefcase className="w-6 h-6 text-[#12ccf7] mb-3" />
              <span className="font-semibold text-sm">Find Jobs</span>
            </Link>
            <Link to="/LearningDashboard" className="bg-white/5 hover:bg-white/10 border border-white/10 p-5 rounded-2xl flex flex-col items-center justify-center text-center transition-all hover:scale-[1.02]">
              <BookOpen className="w-6 h-6 text-[#eb00b0] mb-3" />
              <span className="font-semibold text-sm">Trainings</span>
            </Link>
            <Link to="/OfficeHours" className="bg-white/5 hover:bg-white/10 border border-white/10 p-5 rounded-2xl flex flex-col items-center justify-center text-center transition-all hover:scale-[1.02]">
              <Users className="w-6 h-6 text-[#00bf63] mb-3" />
              <span className="font-semibold text-sm">Office Hours</span>
            </Link>
            <Link to="/Events" className="bg-white/5 hover:bg-white/10 border border-white/10 p-5 rounded-2xl flex flex-col items-center justify-center text-center transition-all hover:scale-[1.02]">
              <Calendar className="w-6 h-6 text-[#ffaffc] mb-3" />
              <span className="font-semibold text-sm">Events</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Today in Democracy Careers (Secondary Stories) */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Latest Insights</h2>
          <Link to="/ThoughtLeadership" className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition-colors">
            View Directory <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((_, i) => {
            const story = stories?.[i] || {
              title: i === 0 ? "The Rise of Relational Organizing: Why It's Working" : i === 1 ? "Decoding Salary Benchmarks for the 2026 Cycle" : "Why Data Directors Are In High Demand This Month",
              category: i === 0 ? "Strategy" : i === 1 ? "Career Path" : "Hiring Trends",
              image: `https://images.unsplash.com/photo-${1500000000000 + i * 1000}?q=80&w=800&auto=format&fit=crop`,
              author: "Staff Writer",
              date: "Today"
            };
            return (
              <div key={i} className="group cursor-pointer flex flex-col h-full bg-white border border-slate-100 rounded-2xl p-4 hover:shadow-md hover:border-blue-100 transition-all">
                <div className="aspect-[16/10] rounded-xl overflow-hidden mb-4 bg-slate-100">
                  <img src={story.featured_image || story.image} alt={story.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="flex-1">
                  <span className="inline-block px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md text-[10px] font-bold uppercase tracking-wider mb-3">{story.category}</span>
                  <h3 className="text-lg font-bold text-slate-900 leading-snug group-hover:text-blue-600 transition-colors mb-2">{story.title}</h3>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500 font-medium">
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