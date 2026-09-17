import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";

export default function AdBanner({ placement, className = "" }) {
  const { data: ads = [] } = useQuery({
    queryKey: ["ads", placement],
    queryFn: () => base44.entities.Advertisement.filter({ is_active: true, placement }),
    staleTime: 60000,
  });

  const ad = React.useMemo(() => {
    if (ads.length === 0) return null;
    let selected = ads[0];
    if (ads.length > 1) {
      const totalWeight = ads.reduce((sum, item) => sum + (item.weight || 1), 0);
      let random = Math.random() * totalWeight;
      for (const item of ads) {
        random -= (item.weight || 1);
        if (random <= 0) {
          selected = item;
          break;
        }
      }
    }
    return selected;
  }, [ads]);

  useEffect(() => {
    if (ad && ad.id) {
      base44.entities.Advertisement.update(ad.id, { impressions: (ad.impressions || 0) + 1 }).catch(() => {});
    }
  }, [ad?.id]);

  if (!ad) return null;

  const isPlaceholder =
    ad.link_url?.includes("example.com") ||
    ad.title?.toLowerCase().includes("placeholder") ||
    ad.partner_name?.toLowerCase().includes("placeholder");

  const handleClick = () => {
    base44.entities.Advertisement.update(ad.id, { clicks: (ad.clicks || 0) + 1 }).catch(() => {});
    window.open(ad.link_url, "_blank", "noopener,noreferrer");
  };

  if (isPlaceholder) {
    return (
      <div className={`rounded-xl border-2 border-dashed border-amber-400 bg-amber-50 text-amber-900 flex items-center justify-center p-6 text-center ${className}`}>
        <div>
          <div className="text-[10px] font-black uppercase tracking-[0.2em] mb-2">Temporary Placeholder</div>
          <div className="text-sm font-bold">Directory ad space — not live content</div>
          <div className="text-xs mt-2 opacity-70">Replace or remove before production.</div>
        </div>
      </div>
    );
  }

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