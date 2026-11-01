import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import SwipeableJobCard from '../components/mobile/SwipeableJobCard';
import { Loader2, Sparkles, ArrowRight, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

export default function MobileJobDiscover() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['discover-jobs'],
    queryFn: () => base44.entities.Job.list('-created_date', 30),
  });

  const handleSwipe = async (direction, job) => {
    if (direction === 'right') {
      toast.success(`Saved job: ${job.title}`, {
        icon: '🔥',
        description: `from ${job.org_name || 'Organization'}`
      });
    }
    setCurrentIndex((prev) => prev + 1);
  };

  const remainingJobs = jobs ? jobs.slice(currentIndex) : [];

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-[#fafafa]">
        <Loader2 className="w-8 h-8 animate-spin text-[#144fd9]" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#fafafa] flex flex-col items-center overflow-hidden font-sans">
      <div className="w-full max-w-md flex flex-col h-[calc(100vh-64px)] p-6">
        
        {/* Header matching STAK */}
        <div className="text-center mb-8 pt-4 shrink-0">
          <h1 className="text-4xl font-black text-[#144fd9] tracking-tight mb-2 leading-none">
            Swipe Into<br/>Your Next Job
          </h1>
          <p className="text-[15px] text-slate-500 font-medium">
            Discover careers in seconds.
          </p>
        </div>

        {/* Card Stack Area */}
        <div className="relative w-full h-[480px] shrink-0 touch-none mb-8">
          {remainingJobs.length > 0 ? (
            remainingJobs.slice(0, 4).map((job, rawIdx) => (
              <SwipeableJobCard
                key={job.id}
                job={job}
                index={rawIdx}
                isTop={rawIdx === 0}
                onSwipe={handleSwipe}
              />
            )).reverse()
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center bg-white rounded-[2rem] border border-slate-200 shadow-sm">
              <Sparkles className="w-12 h-12 text-[#bffa30] mb-4" />
              <h3 className="text-2xl font-bold text-slate-900 mb-2 tracking-tight">You're all caught up!</h3>
              <p className="text-slate-500 font-medium px-8">Check back later for new matches and opportunities.</p>
            </div>
          )}
        </div>

        {/* Footer hints */}
        {remainingJobs.length > 0 && (
          <div className="mt-auto shrink-0 flex items-center justify-between px-2 pb-4">
             <div className="flex flex-col items-center">
               <span className="text-red-500 font-black tracking-widest text-xs mb-1">SKIP</span>
               <ArrowLeft className="w-6 h-6 text-red-500 opacity-50" strokeWidth={3} />
             </div>
             <div className="text-center flex-1 px-4">
               <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center font-black text-lg mx-auto mb-3 shadow-md">
                 S
               </div>
               <p className="text-[13px] text-slate-900 font-semibold leading-snug">Skip what you don't want.</p>
               <p className="text-[13px] text-[#144fd9] font-black leading-snug">Find what's meant for you.</p>
             </div>
             <div className="flex flex-col items-center">
               <span className="text-[#22b370] font-black tracking-widest text-xs mb-1">LIKE</span>
               <ArrowRight className="w-6 h-6 text-[#22b370] opacity-50" strokeWidth={3} />
             </div>
          </div>
        )}
      </div>
    </div>
  );
}