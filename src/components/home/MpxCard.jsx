import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Building2 } from "lucide-react";

/**
 * Compact MPX employer-services teaser for the home right rail.
 * Teaser + link to /ProgramMPX.
 */
export default function MpxCard() {
  return (
    <div className="rounded-2xl border border-black/10 bg-white overflow-hidden">
      <div className="bg-black px-4 py-3 flex items-center gap-2">
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[#12ccf7]">
          <Building2 className="w-3 h-3 text-black" />
        </span>
        <h3 className="text-xs font-black tracking-[0.15em] uppercase text-white">
          MPX Employer Services
        </h3>
      </div>
      <div className="p-4">
        <p className="text-xs text-black/55 leading-relaxed mb-3">
          Payroll, benefits, and HR support built for campaigns and progressive
          orgs — through our partnership with MPX.
        </p>
        <ul className="space-y-1.5 mb-3">
          {["W-2 payroll & multi-state compliance", "Healthcare & benefits portability", "10% off your first 6 months"].map((b) => (
            <li key={b} className="flex items-start gap-1.5 text-[11px] text-black/65">
              <span className="w-1 h-1 rounded-full bg-[#12ccf7] mt-1.5 shrink-0" />
              {b}
            </li>
          ))}
        </ul>
        <Link
          to="/ProgramMPX"
          className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#144fd9] hover:text-black transition-colors"
        >
          Explore MPX <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}