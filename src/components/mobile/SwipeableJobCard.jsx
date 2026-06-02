import React from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { MapPin, Briefcase, Building2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function SwipeableJobCard({ job, onSwipe, index, isTop }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-10, 10]);
  
  // Transform values for "Save" (right) and "Pass" (left) labels
  const saveOpacity = useTransform(x, [0, 50], [0, 1]);
  const passOpacity = useTransform(x, [-50, 0], [1, 0]);

  const handleDragEnd = (event, info) => {
    const threshold = 100;
    if (info.offset.x > threshold) {
      onSwipe('right', job);
    } else if (info.offset.x < -threshold) {
      onSwipe('left', job);
    }
  };

  if (!isTop) {
    // Background cards (scaled down, non-draggable)
    return (
      <motion.div
        className="absolute top-0 left-0 w-full h-[550px] bg-white rounded-3xl shadow-md overflow-hidden border border-slate-200"
        initial={{ scale: 1 - index * 0.05, y: index * 15 }}
        animate={{ scale: 1 - index * 0.05, y: index * 15 }}
        style={{ zIndex: 10 - index }}
      >
        <div className="w-full h-48 bg-slate-50 flex items-center justify-center border-b border-slate-100">
          {job.org_logo ? (
            <img src={job.org_logo} alt={job.org_name} className="h-24 w-auto object-contain opacity-50" />
          ) : (
            <Building2 className="w-16 h-16 text-slate-300" />
          )}
        </div>
      </motion.div>
    );
  }

  // Top card (interactive, draggable)
  return (
    <motion.div
      className="absolute top-0 left-0 w-full h-[550px] bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 cursor-grab active:cursor-grabbing flex flex-col"
      style={{ x, rotate, zIndex: 10 }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      animate={{ x: 0, rotate: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      {/* Visual Header */}
      <div className="w-full h-48 bg-slate-50 flex items-center justify-center border-b border-slate-100 p-6 relative">
        {job.org_logo ? (
          <img src={job.org_logo} alt={job.org_name} className="h-24 w-auto object-contain" />
        ) : (
          <Building2 className="w-16 h-16 text-slate-300" />
        )}
        
        {/* Swipe Indicators */}
        <motion.div 
          className="absolute top-4 left-4 border-4 border-green-500 text-green-500 bg-white/90 rounded-lg px-3 py-1 font-black text-2xl uppercase tracking-widest" 
          style={{ opacity: saveOpacity }}
        >
          SAVE
        </motion.div>
        <motion.div 
          className="absolute top-4 right-4 border-4 border-red-500 text-red-500 bg-white/90 rounded-lg px-3 py-1 font-black text-2xl uppercase tracking-widest" 
          style={{ opacity: passOpacity }}
        >
          PASS
        </motion.div>
      </div>
      
      {/* Content Body */}
      <div className="p-6 flex-1 flex flex-col h-full bg-white">
        <h2 className="text-2xl font-bold text-slate-900 line-clamp-2 mb-1">{job.title}</h2>
        <p className="text-lg font-medium text-[#144fd9] mb-4">{job.org_name}</p>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {job.location_type && (
            <Badge variant="outline" className="flex items-center gap-1 bg-slate-50">
              <MapPin className="w-3 h-3 text-slate-500" /> 
              <span className="capitalize">{job.location_type.replace(/_/g, ' ')}</span>
            </Badge>
          )}
          {job.employment_type && (
            <Badge variant="outline" className="flex items-center gap-1 bg-slate-50">
              <Briefcase className="w-3 h-3 text-slate-500" /> 
              <span className="capitalize">{job.employment_type.replace(/_/g, ' ')}</span>
            </Badge>
          )}
        </div>
        
        <div className="mt-auto pt-4 border-t border-slate-100">
          <p className="text-sm text-slate-600 line-clamp-4 leading-relaxed">
            {job.description ? job.description.replace(/<[^>]*>?/gm, '') : "No description provided."}
          </p>
        </div>
      </div>
    </motion.div>
  );
}