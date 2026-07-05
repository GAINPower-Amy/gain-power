import React from "react";
import { Link } from "react-router-dom";
import { Star, ArrowRight } from "lucide-react";

export default function ShareStoryCTA() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <Link
        to="/shareyourstory"
        className="group block relative bg-gradient-to-r from-[#eb00b0] via-[#144fd9] to-[#12ccf7] rounded-2xl p-8 sm:p-10 overflow-hidden hover:shadow-xl transition-shadow"
      >
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shrink-0">
              <Star className="w-6 h-6 text-[#eb00b0] fill-[#eb00b0]" />
            </div>
            <div>
              <h3 className="text-white font-black uppercase tracking-tight text-xl sm:text-2xl">
                Share Your Story
              </h3>
              <p className="text-white/80 text-sm mt-1 max-w-md">
                Found a job? Won a campaign? Leveled up your skills? Inspire others by sharing your win.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm shrink-0 group-hover:gap-3 transition-all">
            Submit Your Story <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </Link>
    </section>
  );
}