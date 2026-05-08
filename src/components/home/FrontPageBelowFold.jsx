import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Users, BookOpen, Briefcase, Calendar } from 'lucide-react';

export default function FrontPageBelowFold({ stories }) {
  return (
    <div className="space-y-20">
      
      {/* Trending Skills + Career Paths */}
      <section className="bg-slate-900 rounded-3xl p-10 md:p-14 text-white relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 text-white/5 pointer-events-none">
          <Compass className="w-96 h-96" />
        </div>
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
          <div className="max-w-2xl">
            <span className="text-[#bffa30] text-xs font-bold uppercase tracking-widest mb-3 block">Ecosystem Intelligence</span>
            <h2 className="text-4xl font-black mb-6 tracking-tight text-white font-serif">
              Navigating Your Career Path
            </h2>
            <p className="text-slate-300 text-lg leading-relaxed mb-8">
              Discover what skills are in demand right now across progressive organizations. Explore tailored career paths, connect with expert advisors, and find the resources you need to level up.
            </p>
            <div className="flex flex-wrap gap-2 mb-8 lg:mb-0">
              {['Digital Strategy', 'Fundraising', 'Field Organizing', 'Campaign Management', 'Data Analytics', 'Communications', 'Hill Jobs'].map(skill => (
                <span key={skill} className="bg-white/10 text-white border border-white/20 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider hover:bg-white/20 cursor-pointer transition-colors">
                  {skill}
                </span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full lg:w-auto shrink-0">
            <Link to="/Jobs" className="bg-white/5 hover:bg-white/10 border border-white/10 p-6 rounded-2xl flex flex-col items-center justify-center text-center transition-colors">
              <Briefcase className="w-8 h-8 text-[#12ccf7] mb-3" />
              <span className="font-bold text-sm tracking-wider uppercase">Find Jobs</span>
            </Link>
            <Link to="/LearningDashboard" className="bg-white/5 hover:bg-white/10 border border-white/10 p-6 rounded-2xl flex flex-col items-center justify-center text-center transition-colors">
              <BookOpen className="w-8 h-8 text-[#eb00b0] mb-3" />
              <span className="font-bold text-sm tracking-wider uppercase">Trainings</span>
            </Link>
            <Link to="/OfficeHours" className="bg-white/5 hover:bg-white/10 border border-white/10 p-6 rounded-2xl flex flex-col items-center justify-center text-center transition-colors">
              <Users className="w-8 h-8 text-[#00bf63] mb-3" />
              <span className="font-bold text-sm tracking-wider uppercase">Office Hours</span>
            </Link>
            <Link to="/Events" className="bg-white/5 hover:bg-white/10 border border-white/10 p-6 rounded-2xl flex flex-col items-center justify-center text-center transition-colors">
              <Calendar className="w-8 h-8 text-[#ffaffc] mb-3" />
              <span className="font-bold text-sm tracking-wider uppercase">Events</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Today in Democracy Careers (Secondary Stories) */}
      <section>
        <div className="flex items-center justify-between border-b-4 border-slate-900 pb-3 mb-8">
          <h2 className="text-2xl font-black uppercase tracking-tight text-slate-900 font-serif">Today in Democracy Careers</h2>
          <Link to="/ThoughtLeadership" className="text-sm font-bold text-blue-700 hover:text-blue-900 flex items-center gap-1 uppercase tracking-wider">
            View All <ArrowRight className="w-4 h-4" />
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
                <div className="aspect-[4/3] rounded-xl overflow-hidden mb-4 bg-slate-100 border border-slate-200">
                  <img src={story.featured_image || story.image} alt={story.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                </div>
                <div className="flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2 block">{story.category}</span>
                  <h3 className="text-xl font-bold text-slate-900 leading-snug group-hover:text-blue-700 transition-colors font-serif mb-3">{story.title}</h3>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center text-[10px] uppercase tracking-widest text-slate-400 font-bold">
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