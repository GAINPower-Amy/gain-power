import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import SwipeableJobCard from '../components/mobile/SwipeableJobCard';
import { Loader2, RefreshCw, Smartphone, Heart, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function MobileJobDiscover() {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Fetch jobs for discovery
  const { data: jobs, isLoading, refetch } = useQuery({
    queryKey: ['discover-jobs'],
    queryFn: () => base44.entities.Job.list('-created_date', 30),
  });

  const handleSwipe = async (direction, job) => {
    if (direction === 'right') {
      toast.success(`Saved job: ${job.title}`, {
        icon: '🔥',
        description: `from ${job.org_name || 'Organization'}`
      });
      // Future: add to user's saved jobs/bookmarks entity
    }
    setCurrentIndex((prev) => prev + 1);
  };

  const remainingJobs = jobs ? jobs.slice(currentIndex) : [];

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 py-8 px-4 flex flex-col items-center overflow-hidden">
      
      {/* Desktop Warning (Feature meant for mobile) */}
      <div className="hidden md:flex flex-col items-center justify-center mb-8 text-slate-500 bg-white p-4 rounded-xl border border-slate-200 shadow-sm max-w-md w-full">
        <Smartphone className="w-6 h-6 mb-2 text-[#12ccf7]" />
        <p className="text-sm text-center">
          <strong>Mobile Feature Preview</strong><br/>
          This "Swipe Jobs" feature is optimized for touch devices. Shrink your browser window to simulate a phone.
        </p>
      </div>

      <div className="w-full max-w-md flex flex-col h-[calc(100vh-140px)] md:h-auto">
        <div className="flex items-center justify-between mb-6 shrink-0">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Discover Jobs</h1>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Swipe right to save</p>
          </div>
          <div className="bg-white px-3 py-1 rounded-full shadow-sm border border-slate-200 text-xs font-bold text-slate-700">
            {remainingJobs.length} left
          </div>
        </div>

        <div className="relative w-full h-[550px] shrink-0 touch-none">
          {remainingJobs.length > 0 ? (
            // Render up to 3 cards for performance, reversed for visual stacking
            remainingJobs.slice(0, 3).map((job, rawIdx) => (
              <SwipeableJobCard
                key={job.id}
                job={job}
                index={rawIdx}
                isTop={rawIdx === 0}
                onSwipe={handleSwipe}
              />
            )).reverse()
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white rounded-3xl shadow-sm border border-slate-200 p-8 text-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <RefreshCw className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">You're all caught up!</h3>
              <p className="text-sm text-slate-500 mb-6">You've swiped through all available jobs. Check back later for new opportunities.</p>
              <Button onClick={() => { setCurrentIndex(0); refetch(); }} variant="outline" className="rounded-full">
                Start Over
              </Button>
            </div>
          )}
        </div>

        {/* Manual Action Buttons (Mobile friendly) */}
        {remainingJobs.length > 0 && (
          <div className="flex justify-center gap-6 mt-8 shrink-0 pb-8">
            <button
              onClick={() => handleSwipe('left', remainingJobs[0])}
              className="w-16 h-16 rounded-full bg-white border border-slate-200 shadow-md flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors active:scale-95"
            >
              <X className="w-8 h-8" strokeWidth={3} />
            </button>
            <button
              onClick={() => handleSwipe('right', remainingJobs[0])}
              className="w-16 h-16 rounded-full bg-white border border-slate-200 shadow-md flex items-center justify-center text-green-500 hover:bg-green-50 transition-colors active:scale-95"
            >
              <Heart className="w-8 h-8 fill-green-500" strokeWidth={0} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}