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
    <div className="bg-[#fdfdfc] min-h-screen pb-20">
      <PageMeta title="The Daily Front Page" />
      
      {/* Top Front Page Section */}
      <div className="bg-[#fdfdfc] border-b border-slate-200 shadow-sm pt-8 pb-12">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <header className="text-center mb-10 border-b-[6px] border-slate-900 pb-8">
            <h1 className="text-5xl md:text-6xl font-black text-slate-900 uppercase tracking-tighter font-serif">The Daily Front Page</h1>
            <p className="text-slate-500 mt-3 font-semibold tracking-widest uppercase text-sm">The Intelligence Hub for the Democracy Talent Ecosystem</p>
            <div className="flex justify-between items-center mt-8 text-xs font-bold text-slate-400 uppercase tracking-widest border-t-2 border-slate-900 pt-3">
              <span>Vol. 1</span>
              <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
              <span>Washington, D.C. & Everywhere</span>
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