import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { format } from 'date-fns';

const FALLBACK_STORY = {
  title: "Inside the Talent Crisis Facing Progressive Politics",
  subtitle: "As campaign cycles shorten and burnout rates soar, ecosystem leaders are rethinking how we recruit, train, and retain the next generation of operatives before the critical midterms.",
  category: "Industry Report",
  author: "Editorial Team",
  publish_date: new Date().toISOString(),
  featured_image: "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?q=80&w=2070&auto=format&fit=crop",
  cta_label: "Read Full Story",
  cta_destination: "/ThoughtLeadership"
};

export default function FrontPageLeadStory({ story }) {
  const data = story || FALLBACK_STORY;

  return (
    <article className="group flex flex-col h-full">
      <div className="mb-8 pr-0 md:pr-8">
        <span className="inline-block px-3 py-1 rounded-full bg-slate-100/80 text-slate-600 text-[10px] font-bold uppercase tracking-widest mb-4">
          {data.category}
        </span>
        <h2 className="text-3xl md:text-5xl font-bold text-slate-900 leading-[1.1] mb-5 tracking-tight">
          {data.title}
        </h2>
        <p className="text-lg md:text-xl text-slate-500 leading-relaxed mb-8">
          {data.subtitle}
        </p>
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-sm font-semibold text-slate-700">
              {data.author?.charAt(0) || "E"}
            </div>
            <div className="text-left">
              <span className="block font-medium text-slate-900 text-sm">{data.author}</span>
              <span className="text-slate-400 text-xs">{data.publish_date ? format(new Date(data.publish_date), 'MMM d, yyyy') : 'Recently'}</span>
            </div>
          </div>
          
          <Link to={data.cta_destination || '#'} className="inline-flex items-center justify-center gap-2 px-5 py-2 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors shadow-sm w-full sm:w-auto">
            {data.cta_label || "Read Analysis"} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
      
      <div className="mt-auto overflow-hidden rounded-2xl bg-slate-100 aspect-[16/9]">
        <img 
          src={data.featured_image || "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?q=80&w=2070&auto=format&fit=crop"} 
          alt={data.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
        />
      </div>
    </article>
  );
}