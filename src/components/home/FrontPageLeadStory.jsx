import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { format } from 'date-fns';

const FALLBACK_STORY = {
  title: "Inside the Talent Crisis Facing Progressive Politics",
  subtitle: "As campaign cycles shorten and burnout rates soar, ecosystem leaders are rethinking how we recruit, train, and retain the next generation of operatives before the critical midterms.",
  category: "Industry Report",
  author: "Editorial Team",
  publish_date: new Date().toISOString(),
  featured_image: "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?q=80&w=2070&auto=format&fit=crop",
  video_url: "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/2fa5a774f_HeroVideo.mp4",
  cta_label: "Watch Briefing",
  cta_destination: "/ThoughtLeadership"
};

export default function FrontPageLeadStory({ story }) {
  const data = story || FALLBACK_STORY;
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <article className="group flex flex-col h-full bg-white rounded-[24px] border border-slate-200/60 p-6 sm:p-8 shadow-sm hover:shadow-md transition-all">
      <div className="flex flex-col-reverse lg:flex-col gap-8">
        
        {/* Media Area */}
        <div className="relative overflow-hidden rounded-xl bg-slate-100 aspect-[16/9] w-full border border-slate-100">
          {isPlaying && data.video_url ? (
            <video 
              src={data.video_url} 
              autoPlay 
              controls 
              className="w-full h-full object-cover"
            />
          ) : (
            <>
              <img 
                src={data.featured_image || "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?q=80&w=2070&auto=format&fit=crop"} 
                alt={data.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
              />
              {data.video_url && (
                <button 
                  onClick={() => setIsPlaying(true)}
                  className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 transition-colors group/play"
                >
                  <div className="w-16 h-16 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-blue-600 shadow-lg group-hover/play:scale-110 transition-transform">
                    <PlayCircle className="w-8 h-8" />
                  </div>
                </button>
              )}
            </>
          )}
        </div>

        {/* Content Area */}
        <div className="pr-0 xl:pr-12">
          <span className="inline-block px-3 py-1 rounded-md bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider mb-4">
            {data.category}
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 leading-tight mb-4 tracking-tight">
            {data.title}
          </h2>
          <p className="text-base sm:text-lg text-slate-500 leading-relaxed mb-6">
            {data.subtitle}
          </p>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-sm font-semibold text-slate-700">
                {data.author?.charAt(0) || "E"}
              </div>
              <div className="text-left">
                <span className="block font-medium text-slate-900 text-sm">{data.author}</span>
                <span className="text-slate-400 text-xs">{data.publish_date ? format(new Date(data.publish_date), 'MMM d, yyyy') : 'Recently'}</span>
              </div>
            </div>
            
            <Link to={data.cta_destination || '#'} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-700 rounded-lg text-sm font-semibold transition-colors">
              {data.cta_label || "Read Analysis"} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}