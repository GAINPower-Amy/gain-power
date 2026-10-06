import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, HeartHandshake } from "lucide-react";

/**
 * Compact Talent in Transition teaser for the home right rail.
 * Teaser + link to /talent-in-transition.
 */
export default function TalentTransitionCard() {
  return (
    <div className="rounded-2xl border border-black/10 bg-white overflow-hidden">
      <div className="bg-gradient-to-r from-[#eb00b0] to-[#144fd9] px-4 py-3 flex items-center gap-2">
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-white/20">
          <HeartHandshake className="w-3 h-3 text-white" />
        </span>
        <h3 className="text-xs font-black tracking-[0.15em] uppercase text-white">
          Talent in Transition
        </h3>
      </div>
      <div className="p-4">
        <p className="text-xs text-black/55 leading-relaxed mb-3">
          Your campaign ends. Your impact continues. Practical support, state
          resources, and next-step careers for movement staff between roles.
        </p>
        <ul className="space-y-1.5 mb-3">
          {["Health coverage & unemployment guidance", "Transition checklist & state resources", "Jobs, résumé help & career fairs"].map((b) => (
            <li key={b} className="flex items-start gap-1.5 text-[11px] text-black/65">
              <span className="w-1 h-1 rounded-full bg-[#eb00b0] mt-1.5 shrink-0" />
              {b}
            </li>
          ))}
        </ul>
        <Link
          to="/talent-in-transition"
          className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-[#144fd9] hover:text-black transition-colors"
        >
          Get support <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}