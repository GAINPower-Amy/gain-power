import React from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ArrowRight, ExternalLink, Check } from "lucide-react";

const CAREER_CENTER_URL = "https://careercenter.gainpower.org/";

const IN_APP_POINTS = [
  "Post, edit, and renew listings yourself",
  "Applications land in your employer dashboard",
  "Your posting shows on your organization page too",
];

const CAREER_CENTER_POINTS = [
  "The same board and login you have used for years",
  "À la carte posting at $149 per listing",
  "Nothing about your account or listings changes",
];

export default function PostAJob() {
  const track = (destination) =>
    base44.analytics.track({ eventName: "post_a_job_choice", properties: { destination } });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 md:py-16">
      <p className="text-xs font-bold uppercase tracking-widest text-black/40">Employers</p>
      <h1 className="font-display uppercase text-4xl md:text-5xl mt-2">Post a job</h1>
      <p className="mt-3 text-black/60 max-w-2xl">
        Both doors reach the same GAIN Power audience. Pick whichever you are comfortable with — you can move
        between them any time.
      </p>

      <div className="grid md:grid-cols-2 gap-5 mt-10">
        <div className="border-2 border-black rounded-2xl p-7 flex flex-col bg-white">
          <span className="self-start text-[10px] font-bold uppercase tracking-widest bg-[#12ccf7] text-black px-2.5 py-1 rounded-full">
            New
          </span>
          <h2 className="font-display uppercase text-2xl mt-4">Post inside GAIN Power</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-black/70 flex-1">
            {IN_APP_POINTS.map((point) => (
              <li key={point} className="flex gap-2">
                <Check className="w-4 h-4 text-[#12ccf7] shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <Link
            to="/employer-access?intent=job_posting"
            onClick={() => track("in_app")}
            className="mt-6 inline-flex items-center justify-center gap-2 bg-black text-white rounded-full px-6 py-3 font-bold uppercase tracking-wider text-xs hover:bg-black/80 transition-colors"
          >
            Post in GAIN Power <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="border border-black/15 rounded-2xl p-7 flex flex-col bg-black/[0.02]">
          <span className="self-start text-[10px] font-bold uppercase tracking-widest bg-black/10 text-black/60 px-2.5 py-1 rounded-full">
            What you know
          </span>
          <h2 className="font-display uppercase text-2xl mt-4">Continue to the Career Center</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-black/70 flex-1">
            {CAREER_CENTER_POINTS.map((point) => (
              <li key={point} className="flex gap-2">
                <Check className="w-4 h-4 text-black/40 shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <a
            href={CAREER_CENTER_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("career_center")}
            className="mt-6 inline-flex items-center justify-center gap-2 border-2 border-black rounded-full px-6 py-3 font-bold uppercase tracking-wider text-xs hover:bg-black hover:text-white transition-colors"
          >
            Go to the Career Center <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      <p className="mt-8 text-xs text-black/40">
        Questions about either option? <Link to="/contact" className="underline hover:text-black">Contact us</Link>.
      </p>
    </div>
  );
}