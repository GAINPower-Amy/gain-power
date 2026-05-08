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
      <div className="text-center md:text-left mb-6">
        <span className="text-xs font-bold text-blue-700 uppercase tracking-widest mb-3 block border-b-2 border-blue-700 inline-block pb-1">
          {data.category}
        </span>
        <h2 className="text-4xl md:text-5xl font-black text-slate-900 leading-[1.1] mb-5 font-serif tracking-tight">
          {data.title}
        </h2>
        <p className="text-lg text-slate-600 leading-relaxed mb-6 font-serif">
          {data.subtitle}
        </p>
        
        <div className="flex flex-col md:flex-row items-center justify-between pt-6 border-t border-slate-200 mb-6">
          <div className="flex items-center gap-3 mb-4 md:mb-0">
            <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-sm font-bold text-slate-600">
              {data.author?.charAt(0) || "E"}
            </div>
            <div className="text-left text-xs">
              <span className="block font-bold text-slate-900 uppercase tracking-wider">{data.author}</span>
              <span className="text-slate-500 uppercase tracking-widest">{data.publish_date ? format(new Date(data.publish_date), 'MMM d, yyyy') : 'Recently'}</span>
            </div>
          </div>
          
          <Link to={data.cta_destination || '#'} className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-full text-sm font-bold hover:bg-blue-700 transition-colors w-full md:w-auto">
            {data.cta_label || "Read Story"} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
      
      <div className="mt-auto overflow-hidden rounded-xl bg-slate-100 aspect-[16/10] border border-slate-200">
        <img 
          src={data.featured_image || "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?q=80&w=2070&auto=format&fit=crop"} 
          alt={data.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      </div>
    </article>
  );
}