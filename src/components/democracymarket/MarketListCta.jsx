import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function MarketListCta() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-4">
      <div className="bg-black text-white rounded-[18px] px-6 sm:px-12 py-12 sm:py-14">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-display uppercase text-3xl sm:text-4xl leading-tight">
              Put your firm in the <span className="text-[#bffa30]">Market</span>
            </h2>
            <p className="mt-4 text-white/70 leading-relaxed">
              Reach the campaign professionals, nonprofits, and committees looking for exactly what you do.
              Listings are reviewed by GAIN Power before they go live.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/OrgMembershipUpgrade"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#bffa30] text-black font-extrabold uppercase tracking-wide text-sm rounded-full hover:bg-[#d3ff62] transition-colors"
            >
              Get listed <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/WhyListYourOrg"
              className="inline-flex items-center gap-2 px-6 py-3 border border-white/25 text-white font-bold uppercase tracking-wide text-sm rounded-full hover:bg-white/10 transition-colors"
            >
              Why list
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}