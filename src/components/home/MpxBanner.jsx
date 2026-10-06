import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle } from "lucide-react";

/**
 * Center-feed banner surfacing the MPX employer-services partnership
 * above the composer on the logged-in home dashboard. Teaser + link.
 */
export default function MpxBanner() {
  return (
    <Link
      to="/ProgramMPX"
      className="block rounded-2xl overflow-hidden border border-black/10 bg-black text-white shadow-sm group"
    >
      <div className="relative px-5 py-4 sm:px-6 sm:py-5">
        <div className="absolute top-0 right-[-60px] w-[220px] h-[140px] rounded-full bg-[#12ccf7] blur-[100px] opacity-20 pointer-events-none" />
        <div className="relative flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 bg-[#12ccf7]/15 text-[#12ccf7] text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full mb-2">
              GAIN Power × MPX Partnership
            </div>
            <h3 className="text-base sm:text-lg font-black uppercase tracking-tight leading-tight">
              Stronger employers. Stronger campaigns.
            </h3>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-white/70">
                <CheckCircle className="w-3 h-3 text-[#12ccf7]" /> Payroll, benefits &amp; HR built for campaigns
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-white/70">
                <CheckCircle className="w-3 h-3 text-[#12ccf7]" /> GAIN members get 10% off first 6 months
              </span>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 bg-[#12ccf7] text-black text-xs font-bold uppercase tracking-wide rounded-full px-4 py-2.5 shrink-0 self-start sm:self-center group-hover:bg-[#12ccf7]/90 transition-colors">
            Explore MPX <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}