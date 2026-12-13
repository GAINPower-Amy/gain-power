import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import AdBanner from "@/components/shared/AdBanner";

/**
 * Advertising space in the dashboard's left rail.
 * Shows a live, approved ad for the "home_feed_left" placement; when no paid ad
 * is running it shows the house ad so the slot is never blank.
 */
export default function LeftRailAd() {
  const houseAd = (
    <div className="rounded-xl border border-black/10 bg-black text-white overflow-hidden">
      <div className="px-4 pt-4 pb-3">
        <span className="text-[9px] font-black tracking-[0.2em] text-[#bffa30]">ADVERTISE HERE</span>
        <p className="mt-2 text-sm font-bold leading-snug">Reach the people who power democracy.</p>
        <p className="mt-1 text-[11px] text-white/55 leading-relaxed">
          Put your organization in front of GAIN Power members on every dashboard visit.
        </p>
      </div>
      <Link
        to="/AdvertiseWithGAIN"
        className="flex items-center justify-between px-4 py-2.5 bg-[#12ccf7] text-black text-[11px] font-bold uppercase tracking-wider hover:bg-[#12ccf7]/90 transition-colors"
      >
        See ad options <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );

  return <AdBanner placement="home_feed_left" className="aspect-[4/5]" fallback={houseAd} />;
}