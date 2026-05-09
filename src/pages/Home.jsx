import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageMeta from '@/components/shared/PageMeta';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ChevronRight, Briefcase, Users } from 'lucide-react';

export default function Home() {
  const { data: leadStories } = useQuery({
    queryKey: ['lead_stories'],
    queryFn: () => base44.entities.EditorialStory.filter({ status: 'published', homepage_placement: 'lead_story' }, '-priority', 1),
    initialData: []
  });

  const { data: belowFoldStories } = useQuery({
    queryKey: ['below_fold_stories'],
    queryFn: () => base44.entities.EditorialStory.filter({ status: 'published', homepage_placement: 'below_fold' }, '-priority', 4),
    initialData: []
  });

  const { data: briefItems } = useQuery({
    queryKey: ['daily_briefs'],
    queryFn: () => base44.entities.DailyBriefItem.filter({ status: 'published' }, '-priority', 5),
    initialData: []
  });

  const { data: featuredVoices } = useQuery({
    queryKey: ['featured_voices'],
    queryFn: () => base44.entities.FeaturedVoice.filter({ status: 'published' }, '-priority', 3),
    initialData: []
  });

  const { data: jobs } = useQuery({
    queryKey: ['featured_jobs'],
    queryFn: () => base44.entities.Job.filter({ status: 'published' }, '-published_at', 5),
    initialData: []
  });

  const today = format(new Date(), 'EEEE, MMMM d, yyyy');

  const leadStory = leadStories[0];

  return (
    <div className="bg-[#f9f8f6] min-h-screen text-slate-900 font-serif pb-20">
      <PageMeta title="GAIN Power | The Intelligence Hub" />
      
      {/* Newspaper Header */}
      <header className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-12 pb-6">
        <div className="border-b-4 border-black pb-6 text-center">
          <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tighter mb-4 font-serif">
            The Intelligence Hub
          </h1>
          <div className="flex justify-between items-center border-t border-b border-black py-2 mt-4 text-sm font-bold uppercase tracking-widest font-sans">
            <span>Vol. 1</span>
            <span>{today}</span>
            <span>Democracy's Front Page</span>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: The Daily Brief & Jobs */}
          <div className="lg:col-span-3 space-y-8">
            <div className="border-t-2 border-black pt-4">
              <h2 className="text-xl font-black uppercase mb-4 font-sans tracking-tight">The Daily Brief</h2>
              <div className="space-y-6">
                {(briefItems.length > 0 ? briefItems : [1,2,3]).map((item, i) => {
                  const isPlaceholder = typeof item === 'number';
                  return (
                    <div key={i} className="border-b border-slate-300 pb-4 last:border-0">
                      <span className="text-xs font-bold text-red-700 uppercase font-sans">{isPlaceholder ? "Breaking" : item.category_label}</span>
                      <h3 className="text-md font-bold mt-1 leading-snug">
                        {isPlaceholder ? "New organizing tactics sweeping the midwest ahead of midterms." : item.headline}
                      </h3>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="border-t-2 border-black pt-4 bg-slate-100 p-4">
              <h2 className="text-xl font-black uppercase mb-4 font-sans tracking-tight flex items-center gap-2">
                <Briefcase className="w-5 h-5" /> Hot Jobs
              </h2>
              <div className="space-y-4">
                {(jobs.length > 0 ? jobs : [1,2,3]).map((job, i) => {
                  const isPlaceholder = typeof job === 'number';
                  return (
                    <div key={i} className="border-b border-slate-300 pb-3 last:border-0">
                      <Link to={isPlaceholder ? "/Jobs" : `/job/${job.id}`}>
                        <h3 className="font-bold text-sm leading-tight hover:underline cursor-pointer">
                          {isPlaceholder ? "Senior Digital Strategist" : job.title}
                        </h3>
                        <p className="text-xs text-slate-600 font-sans mt-1">
                          {isPlaceholder ? "Progressive Victory Fund" : job.org_name}
                        </p>
                      </Link>
                    </div>
                  );
                })}
              </div>
              <Link to="/Jobs" className="block text-center text-xs font-bold uppercase mt-4 hover:underline font-sans">
                View All Opportunities →
              </Link>
            </div>
          </div>

          {/* Center Column: Lead Story */}
          <div className="lg:col-span-6 border-l border-r border-slate-300 px-0 lg:px-8">
            {leadStory ? (
              <article>
                <h1 className="text-4xl md:text-5xl font-black leading-tight mb-4">
                  {leadStory.title}
                </h1>
                <p className="text-xl text-slate-700 mb-6 italic">
                  {leadStory.subtitle}
                </p>
                {leadStory.featured_image && (
                  <div className="mb-6">
                    <img src={leadStory.featured_image} alt={leadStory.title} className="w-full grayscale hover:grayscale-0 transition-all duration-700 border border-slate-300 p-1" />
                    <p className="text-xs text-right mt-2 text-slate-500 font-sans uppercase">Photography / GAIN Power</p>
                  </div>
                )}
                <div className="prose prose-slate font-serif max-w-none text-lg">
                  {leadStory.body ? <p>{leadStory.body.substring(0, 500)}...</p> : <p>The landscape of political organizing is shifting dramatically as new technologies and grassroots strategies merge. Campaigns are finding that traditional methods must be augmented with hyper-targeted digital outreach to maintain engagement...</p>}
                </div>
                <Link to="/ThoughtLeadership" className="inline-flex items-center text-sm font-bold uppercase mt-6 hover:underline font-sans">
                  Read Full Investigation <ChevronRight className="w-4 h-4" />
                </Link>
              </article>
            ) : (
              <article>
                <h1 className="text-4xl md:text-5xl font-black leading-tight mb-4">
                  The Future of Progressive Infrastructure
                </h1>
                <p className="text-xl text-slate-700 mb-6 italic">
                  How a new generation of operatives is reshaping the way campaigns are run, from local school boards to national races.
                </p>
                <div className="mb-6 bg-slate-200 aspect-[4/3] flex items-center justify-center border border-slate-300 p-1">
                  <span className="text-slate-400 font-sans uppercase text-sm font-bold">Lead Image Placement</span>
                </div>
                <div className="prose prose-slate font-serif max-w-none text-lg">
                  <p>The landscape of political organizing is shifting dramatically as new technologies and grassroots strategies merge. Campaigns are finding that traditional methods must be augmented with hyper-targeted digital outreach to maintain engagement...</p>
                </div>
                <Link to="/ThoughtLeadership" className="inline-flex items-center text-sm font-bold uppercase mt-6 hover:underline font-sans">
                  Read Full Investigation <ChevronRight className="w-4 h-4" />
                </Link>
              </article>
            )}

            {/* Below the Fold Stories */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12 border-t-2 border-black pt-8">
              {(belowFoldStories.length > 0 ? belowFoldStories.slice(0,2) : [1,2]).map((story, i) => {
                const isPlaceholder = typeof story === 'number';
                return (
                  <article key={i}>
                    {(!isPlaceholder && story.featured_image) ? (
                      <img src={story.featured_image} className="w-full h-40 object-cover grayscale mb-3" alt=""/>
                    ) : (
                      <div className="w-full h-40 bg-slate-200 mb-3 grayscale"></div>
                    )}
                    <h3 className="text-2xl font-bold leading-tight mb-2 hover:underline cursor-pointer">
                      <Link to="/ThoughtLeadership">
                        {isPlaceholder ? "Fundraising in the Digital Age: What Works Now" : story.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-slate-700 line-clamp-3">
                      {isPlaceholder ? "An analysis of Q3 reports shows a surprising trend in small-dollar donations across competitive districts." : story.subtitle}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Right Column: Featured Voices */}
          <div className="lg:col-span-3 space-y-8">
            <div className="border-t-2 border-black pt-4">
              <h2 className="text-xl font-black uppercase mb-4 font-sans tracking-tight flex items-center gap-2">
                <Users className="w-5 h-5" /> Voices
              </h2>
              <div className="space-y-8">
                {(featuredVoices.length > 0 ? featuredVoices : [1,2,3]).map((voice, i) => {
                  const isPlaceholder = typeof voice === 'number';
                  return (
                    <div key={i} className="text-center border-b border-slate-300 pb-6 last:border-0">
                      <div className="w-24 h-24 mx-auto bg-slate-200 rounded-full mb-4 overflow-hidden grayscale border-2 border-white outline outline-1 outline-slate-300">
                        {(!isPlaceholder && voice.image_url) && <img src={voice.image_url} alt="" className="w-full h-full object-cover"/>}
                      </div>
                      <p className="text-lg italic font-medium leading-snug mb-3">
                        "{isPlaceholder ? "The most important work happens between election cycles, not just during them." : voice.quote_or_insight}"
                      </p>
                      <h4 className="font-bold text-sm uppercase font-sans">{isPlaceholder ? "Jane Doe" : voice.name}</h4>
                      <p className="text-xs text-slate-500 font-sans">{isPlaceholder ? "Veteran Strategist" : voice.role}</p>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="bg-black text-white p-6 text-center">
              <h3 className="text-xl font-bold uppercase font-sans mb-2">Need Expert Guidance?</h3>
              <p className="text-sm text-slate-300 mb-4 font-sans">Connect with seasoned professionals for 1-on-1 coaching.</p>
              <Link to="/OfficeHours" className="inline-block bg-white text-black font-bold uppercase font-sans text-xs px-6 py-3 hover:bg-slate-200 transition-colors">
                Book Office Hours
              </Link>
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}