import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageMeta from '@/components/shared/PageMeta';
import { Link } from 'react-router-dom';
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

  const { data: advisors } = useQuery({
    queryKey: ['featured_advisors'],
    queryFn: () => base44.entities.AdvisorProfile.filter({ status: 'approved' }, '-created_date', 4),
    initialData: []
  });

  const leadStory = stories.find(s => s.homepage_placement === 'lead_story') || stories[0];

  return (
    <div className="bg-slate-50 min-h-screen pb-20">
      <PageMeta title="GAIN Power | The Civic Talent Network" />
      
      {/* Platform Orientation Hero */}
      <div className="bg-white border-b border-slate-200 pt-16 pb-20">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="max-w-3xl mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-semibold tracking-wide mb-6">
              <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span></span>
              The Professional Platform for Democracy
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 tracking-tight leading-[1.1] mb-6">
              The operating system for civic talent.
            </h1>
            <p className="text-xl text-slate-500 leading-relaxed mb-10">
              Connect with expert advisors, discover high-impact roles, attend specialized trainings, and access the intelligence you need to navigate your progressive career.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/Jobs" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all shadow-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                Find Jobs
              </Link>
              <Link to="/OfficeHours" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-all shadow-sm">
                <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                Book Office Hours
              </Link>
              <Link to="/LearningDashboard" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-all shadow-sm">
                <svg className="w-4 h-4 text-pink-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                Attend Trainings
              </Link>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pt-16 border-t border-slate-100">
            {/* Center/Left: Lead Story/Featured Intelligence */}
            <div className="lg:col-span-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-slate-900 tracking-tight">Featured Intelligence</h2>
              </div>
              <FrontPageLeadStory story={leadStory} />
            </div>

            {/* Right Column: Briefs & Voices */}
            <div className="lg:col-span-4 space-y-8">
              <FrontPageNewsRail briefs={briefs} />
              <FrontPageFeaturedVoices voices={voices} />
            </div>
          </div>
        </div>
      </div>

      {/* Middle & Lower Sections */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-16">
        <FrontPageBelowFold stories={stories.filter(s => s.id !== leadStory?.id)} advisors={advisors} />
      </div>
    </div>
  );
}