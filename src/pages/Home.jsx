import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageMeta from '@/components/shared/PageMeta';
import FrontPageNewsRail from '@/components/home/FrontPageNewsRail';
import FrontPageLeadStory from '@/components/home/FrontPageLeadStory';
import FrontPageFeaturedVoices from '@/components/home/FrontPageFeaturedVoices';
import FrontPageBelowFold from '@/components/home/FrontPageBelowFold';

export default function Home() {
  const { data: stories } = useQuery({
    queryKey: ['editorial_stories'],
    queryFn: () => base44.entities.EditorialStory.filter({ status: 'published' }, '-priority', 10),
    initialData: []
  });

  const { data: briefs } = useQuery({
    queryKey: ['daily_briefs'],
    queryFn: () => base44.entities.DailyBriefItem.filter({ status: 'published' }, '-priority', 10),
    initialData: []
  });

  const { data: voices } = useQuery({
    queryKey: ['featured_voices'],
    queryFn: () => base44.entities.FeaturedVoice.filter({ status: 'published' }, '-priority', 10),
    initialData: []
  });

  const leadStory = stories.find(s => s.homepage_placement === 'lead_story') || stories[0];

  return (
    <div className="bg-slate-50/50 min-h-screen pb-20">
      <PageMeta title="The Daily Front Page" />
      
      {/* Top Front Page Section */}
      <div className="bg-white border-b border-slate-200 pt-10 pb-16">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <header className="mb-10 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-100">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50/50 border border-blue-100 text-blue-700 text-xs font-semibold tracking-wide mb-4">
                <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span></span>
                Live Intelligence
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">The Front Page</h1>
              <p className="text-slate-500 mt-2 text-base">The operating system for the democracy talent ecosystem.</p>
            </div>
            <div className="flex flex-col md:items-end text-sm text-slate-500 font-medium">
              <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
              <span className="text-slate-400">Curated for Democracy Professionals</span>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: What's Happening */}
            <div className="lg:col-span-3">
              <FrontPageNewsRail briefs={briefs} />
            </div>

            {/* Center Column: Lead Story */}
            <div className="lg:col-span-6 lg:border-x lg:border-slate-200 lg:px-10">
              <FrontPageLeadStory story={leadStory} />
            </div>

            {/* Right Column: Featured Voices */}
            <div className="lg:col-span-3">
              <FrontPageFeaturedVoices voices={voices} />
            </div>
          </div>
        </div>
      </div>

      {/* Below the Fold Sections */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-16">
        <FrontPageBelowFold stories={stories.filter(s => s.id !== leadStory?.id)} />
      </div>
    </div>
  );
}