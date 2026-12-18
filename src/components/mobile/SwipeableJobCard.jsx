import React, { useState } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { MapPin, Briefcase, DollarSign, X, Heart } from 'lucide-react';
import { formatJobPay } from '@/lib/jobPay';

export default function SwipeableJobCard({ job, onSwipe, index, isTop }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const [exitX, setExitX] = useState(0);

  const handleDragEnd = (event, info) => {
    const threshold = 100;
    if (info.offset.x > threshold) {
      handleAction('right');
    } else if (info.offset.x < -threshold) {
      handleAction('left');
    }
  };

  const handleAction = (direction) => {
    setExitX(direction === 'right' ? window.innerWidth : -window.innerWidth);
    setTimeout(() => onSwipe(direction, job), 200);
  };

  const cardStyle = "absolute top-0 left-0 w-full h-[480px] rounded-[2rem] shadow-2xl flex flex-col";
  
  if (!isTop) {
    const bgRotations = [-3, 3, -1];
    const bgColors = ["bg-[#ef4444]", "bg-[#10b981]", "bg-[#144fd9]"]; // Red, Green, Blue background variants
    
    return (
      <motion.div
        className={`${cardStyle} ${bgColors[index % bgColors.length]} origin-bottom border border-white/20`}
        initial={{ scale: 1 - index * 0.04, y: index * 12, rotate: bgRotations[index % bgRotations.length] }}
        animate={{ scale: 1 - index * 0.04, y: index * 12, rotate: bgRotations[index % bgRotations.length] }}
        style={{ zIndex: 10 - index }}
      >
        <div className="p-8 h-full flex flex-col justify-center items-center opacity-20 text-white">
           <Briefcase className="w-24 h-24 mb-4" />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`${cardStyle} bg-[#0f172a] cursor-grab active:cursor-grabbing text-white overflow-hidden border border-[#1e293b]`}
      style={{ x, rotate, zIndex: 10 }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      animate={exitX !== 0 ? { x: exitX, rotate: exitX > 0 ? 20 : -20, opacity: 0 } : { x: 0, rotate: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
    >
      <div className="p-8 flex-1 flex flex-col relative z-10">
        <div className="mb-auto">
           {job.org_logo ? (
             <div className="w-14 h-14 bg-white rounded-2xl p-2 mb-6 flex items-center justify-center shadow-lg">
               <img src={job.org_logo} alt={job.org_name} className="w-full h-full object-contain" />
             </div>
           ) : (
             <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-6 shadow-inner border border-white/5">
               <Briefcase className="w-6 h-6 text-white/50" />
             </div>
           )}
           <h2 className="text-[1.75rem] font-black leading-tight mb-3 tracking-tight">{job.title}</h2>
           <div className="flex items-center text-slate-300 gap-2 text-sm font-medium">
             <span className="truncate max-w-[150px]">{job.org_name || 'Confidential'}</span>
             <span>•</span>
             <span className="flex items-center gap-1 truncate"><MapPin className="w-3 h-3"/> {job.location_text || 'Remote'}</span>
           </div>
        </div>

        <div className="flex flex-col gap-3 mt-6">
           {job.location_type && (
             <div className="flex items-center">
               <span className="px-4 py-2 bg-white text-[#144fd9] rounded-full text-xs font-bold flex items-center gap-2 shadow-sm w-max">
                 <MapPin className="w-3.5 h-3.5" />
                 <span className="capitalize tracking-wide">{job.location_type.replace(/_/g, ' ')}</span>
               </span>
             </div>
           )}
           {job.employment_type && (
             <div className="flex items-center">
               <span className="px-4 py-2 bg-white text-[#144fd9] rounded-full text-xs font-bold flex items-center gap-2 shadow-sm w-max">
                 <Briefcase className="w-3.5 h-3.5" />
                 <span className="capitalize tracking-wide">{job.employment_type.replace(/_/g, ' ')}</span>
               </span>
             </div>
           )}
           {formatJobPay(job) && (
             <div className="flex items-center">
               <span className="px-4 py-2 bg-white text-[#22b370] rounded-full text-xs font-bold flex items-center gap-2 shadow-sm w-max">
                 <DollarSign className="w-3.5 h-3.5" />
                 <span className="tracking-wide">{formatJobPay(job)}</span>
               </span>
             </div>
           )}
        </div>
      </div>

      <div className="bg-white rounded-t-[2.5rem] flex justify-center gap-8 relative mt-auto h-[120px] items-center px-8 z-20">
          {/* Faint swipe hints behind buttons */}
          <div className="absolute left-6 text-red-100 font-black text-4xl -rotate-12 select-none pointer-events-none">NO</div>
          <div className="absolute right-6 text-green-100 font-black text-4xl rotate-12 select-none pointer-events-none">YES</div>
          
          <button 
            onClick={() => handleAction('left')}
            className="w-16 h-16 bg-white rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-100 flex items-center justify-center text-red-500 hover:bg-red-50 hover:scale-105 transition-all active:scale-95 z-30"
          >
            <X className="w-7 h-7" strokeWidth={3} />
          </button>
          <button 
            onClick={() => handleAction('right')}
            className="w-16 h-16 bg-white rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-slate-100 flex items-center justify-center text-[#22b370] hover:bg-green-50 hover:scale-105 transition-all active:scale-95 z-30"
          >
            <Heart className="w-7 h-7 fill-current" strokeWidth={1} />
          </button>
      </div>
    </motion.div>
  );
}