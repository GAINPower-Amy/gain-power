import React from "react";

export default function BadgeCard({ badge }) {
  return (
    <div className="flex flex-col items-center text-center group cursor-pointer">
      <div className="relative w-20 h-20 bg-black/5 rounded-full flex items-center justify-center mb-3 group-hover:bg-[#12ccf7]/15 transition-all border border-black/10 group-hover:border-[#12ccf7]/40">
        {badge.badge_icon ? (
          <img src={badge.badge_icon} alt={badge.badge_name} className="w-12 h-12 object-contain" />
        ) : (
          <div className="text-2xl">⭐</div>
        )}
      </div>
      <p className="text-xs font-bold text-black text-center line-clamp-2 mb-1">{badge.badge_name}</p>
      <p className="text-[10px] text-black/50">
        {new Date(badge.earned_at).toLocaleDateString()}
      </p>
    </div>
  );
}