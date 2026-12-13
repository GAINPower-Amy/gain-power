import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { safeUrl } from "@/lib/safeUrl";

export default function AdBanner({ placement, className = "", fallback = null }) {
  const { data: ads = [] } = useQuery({
    queryKey: ["ads", placement],
    queryFn: () => base44.entities.Advertisement.filter({ is_active: true, status: "approved", placement }),
    staleTime: 60000,
  });

  const ad = React.useMemo(() => {
    if (!ads || ads.length === 0) return null;
    const now = new Date();
    const live = ads.filter(a => {
      if (a.starts_at && new Date(a.starts_at) > now) return false;
      if (a.ends_at && new Date(a.ends_at) < now) return false;
      return true;
    });
    if (live.length === 0) return null;
    let selected = live[0];
    if (live.length > 1) {
      const totalWeight = live.reduce((sum, item) => sum + (item.weight || 1), 0);
      let random = Math.random() * totalWeight;
      for (const item of live) {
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

  // A slot with no live ad shows its fallback (a house ad) instead of collapsing.
  if (!ad) return fallback;

  const handleClick = () => {
    base44.entities.Advertisement.update(ad.id, { clicks: (ad.clicks || 0) + 1 }).catch(() => {});
    window.open(safeUrl(ad.link_url) || "about:blank", "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className={`relative group overflow-hidden rounded-xl border border-black/10 cursor-pointer bg-black/5 flex items-center justify-center ${className}`}
      onClick={handleClick}
    >
      <img src={ad.image_url} alt={ad.title || "Advertisement"} className="w-full h-full object-contain" />
      <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm text-white text-[9px] uppercase tracking-wider px-2 py-0.5 rounded font-semibold">
        Sponsored
      </div>
    </div>
  );
}