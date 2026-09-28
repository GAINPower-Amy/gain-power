import React, { useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { safeUrl } from "@/lib/safeUrl";
import { ArrowRight, Megaphone } from "lucide-react";

/**
 * Native-style promoted post card for the activity feed.
 * Pulls approved ads with the given placement and renders one as a
 * feed card (visually consistent with BiteCard), with a "Promoted" label.
 * `index` picks deterministically among multiple live ads so different
 * slots can surface different creatives.
 */
export default function PromotedFeedCard({ placement = "activity_feed", index = 0 }) {
  const { data: ads = [] } = useQuery({
    queryKey: ["ads", placement],
    queryFn: () => base44.entities.Advertisement.filter({ is_active: true, status: "approved", placement }),
    staleTime: 60000,
  });

  const ad = useMemo(() => {
    if (!ads || ads.length === 0) return null;
    const now = new Date();
    const live = ads.filter((a) => {
      if (a.starts_at && new Date(a.starts_at) > now) return false;
      if (a.ends_at && new Date(a.ends_at) < now) return false;
      return true;
    });
    if (live.length === 0) return null;
    return live[Math.abs(index) % live.length];
  }, [ads, index]);

  useEffect(() => {
    if (ad?.id) {
      base44.entities.Advertisement.update(ad.id, { impressions: (ad.impressions || 0) + 1 }).catch(() => {});
    }
  }, [ad?.id]);

  if (!ad) return null;

  const handleClick = () => {
    base44.entities.Advertisement.update(ad.id, { clicks: (ad.clicks || 0) + 1 }).catch(() => {});
    const url = safeUrl(ad.link_url);
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      onClick={handleClick}
      className="border border-black/8 rounded-2xl p-5 hover:border-black/25 transition-all bg-white flex flex-col h-full cursor-pointer relative overflow-hidden"
    >
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[9px] font-black tracking-[0.2em] text-[#12ccf7]">PROMOTED</span>
        <span className="ml-auto inline-flex items-center gap-1 text-[9px] text-black/25">
          <Megaphone className="w-3 h-3" /> Sponsored
        </span>
      </div>

      {ad.image_url && (
        <img src={ad.image_url} alt={ad.title || ""} className="w-full h-28 object-cover rounded-xl mb-3" />
      )}

      <p className="font-bold text-sm leading-snug mb-1.5 flex-1">{ad.title}</p>
      {ad.partner_name && <p className="text-[11px] text-black/35 mb-2">{ad.partner_name}</p>}

      <div className="flex items-center gap-2 mt-auto pt-2 border-t border-black/5">
        <span className="text-[11px] font-semibold text-[#12ccf7] flex items-center gap-0.5 ml-auto">
          Learn more <ArrowRight className="w-3 h-3" />
        </span>
      </div>
    </div>
  );
}