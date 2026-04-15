import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";

export default function AdBanner({ placement, className = "" }) {
  const { data: ads = [] } = useQuery({
    queryKey: ["ads", placement],
    queryFn: () => base44.entities.Advertisement.filter({ is_active: true, placement }),
    staleTime: 60000,
  });

  if (ads.length === 0) return null;

  // Pick a random ad from the active ones based on their weight
  let ad = ads[0];
  if (ads.length > 1) {
    const totalWeight = ads.reduce((sum, item) => sum + (item.weight || 1), 0);
    let random = Math.random() * totalWeight;
    for (const item of ads) {
      random -= (item.weight || 1);
      if (random <= 0) {
        ad = item;
        break;
      }
    }
  }

  const handleClick = () => {
    // In a real scenario we might track clicks in the DB here via a quick API call
    base44.entities.Advertisement.update(ad.id, { clicks: (ad.clicks || 0) + 1 }).catch(() => {});
    window.open(ad.link_url, "_blank", "noopener,noreferrer");
  };

  return (
    <div 
      className={`relative group overflow-hidden rounded-xl border border-black/10 cursor-pointer bg-black/5 flex items-center justify-center ${className}`}
      onClick={handleClick}
    >
      <img src={ad.image_url} alt={ad.title || "Advertisement"} className="w-full h-full object-cover" />
      <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm text-white text-[9px] uppercase tracking-wider px-2 py-0.5 rounded font-semibold">
        Sponsored
      </div>
    </div>
  );
}