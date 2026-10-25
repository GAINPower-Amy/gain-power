import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Building2, UserPlus } from 'lucide-react';

export default function QuickAccessBar() {
  return (
    <div className="fixed top-[260px] right-6 z-50 flex flex-col gap-2">
      <div className="bg-white p-2 rounded-2xl shadow-2xl border border-black/10 flex flex-col gap-2">
        <Link 
          to="/Jobs" 
          className="group relative w-12 h-12 flex items-center justify-center rounded-xl bg-[#bffa30] text-black hover:bg-[#8ec800] transition-colors"
        >
          <Briefcase className="w-5 h-5" />
          <span className="absolute right-full mr-4 bg-black text-white text-xs font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-lg">
            Find Jobs
          </span>
        </Link>
        <Link 
          to="/democracydirectories" 
          className="group relative w-12 h-12 flex items-center justify-center rounded-xl bg-[#12ccf7] text-black hover:bg-[#0da0c4] transition-colors"
        >
          <Building2 className="w-5 h-5" />
          <span className="absolute right-full mr-4 bg-black text-white text-xs font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-lg">
            Browse Directory
          </span>
        </Link>
        <Link 
          to="/Apply"
          className="group relative w-12 h-12 flex items-center justify-center rounded-xl bg-black text-white hover:bg-black/80 transition-colors"
        >
          <UserPlus className="w-5 h-5" />
          <span className="absolute right-full mr-4 bg-black text-white text-xs font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-lg">
            Join the Network
          </span>
        </Link>
      </div>
    </div>
  );
}