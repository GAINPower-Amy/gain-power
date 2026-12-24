import React from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ArrowRight, ExternalLink, Check, Clock } from "lucide-react";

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

// In-app posting runs on paid organization plans, which are paused while GAIN Power
// is being finished. Until they reopen, the Career Center is the way to post: this
// page must not start an employer sign-up that ends at a paused checkout. The
// employer sign-up flow (/employer-access) stays in the code for when it reopens.
export default function PostAJob() {
  const track = (destination) =>
    base44.analytics.track({ eventName: "post_a_job_choice", properties: { destination } });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 md:py-16">
      <p className="text-xs font-bold uppercase tracking-widest text-black/40">Employers</p>
      <h1 className="font-display uppercase text-4xl md:text-5xl mt-2">Post a job</h1>
      <p className="mt-3 text-black/60 max-w-2xl">
        Posting on the Career Center is open now. Posting inside GAIN Power is opening soon.
      </p>

      <div className="border-2 border-black rounded-2xl p-7 sm:p-9 bg-white shadow-[6px_6px_0_#000] mt-10">
        <span className="self-start inline-block text-[10px] font-bold uppercase tracking-widest bg-[#bffa30] text-black px-2.5 py-1 rounded-full">
          Available now
        </span>
        <h2 className="font-display uppercase text-3xl md:text-4xl mt-4">Post on the Career Center</h2>
        <p className="mt-2 text-sm text-black/60 max-w-2xl">
          The job board campaign professionals already use, with à la carte posting per listing.
        </p>
        <ul className="mt-5 grid sm:grid-cols-3 gap-3 text-sm text-black/70">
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
          className="mt-7 inline-flex w-full sm:w-auto items-center justify-center gap-2 bg-black text-white rounded-full px-7 py-4 font-bold uppercase tracking-wider text-sm hover:bg-black/80 transition-colors"
        >
          Go to the Career Center <ExternalLink className="w-4 h-4" />
        </a>
        <p className="mt-3 text-xs text-black/40">Opens careercenter.gainpower.org in a new tab.</p>
      </div>

      <div className="border-2 border-dashed border-black/20 rounded-2xl p-7 mt-6 bg-black/[0.02]">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest bg-black/10 text-black/60 px-2.5 py-1 rounded-full">
          <Clock className="w-3 h-3" /> Opening soon
        </span>
        <h2 className="font-display uppercase text-2xl mt-4">Post inside GAIN Power</h2>
        <p className="mt-2 text-sm text-black/60 max-w-2xl">
          In-app posting opens when paid organization plans reopen. There is nothing to sign up for yet.
        </p>
        <ul className="mt-4 space-y-2.5 text-sm text-black/55">
          {IN_APP_POINTS.map((point) => (
            <li key={point} className="flex gap-2">
              <Check className="w-4 h-4 text-black/25 shrink-0 mt-0.5" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-sm text-black/60">
          Want to hear when it opens?{" "}
          <Link to="/contact" className="font-bold underline hover:text-black">
            Contact us <ArrowRight className="w-3 h-3 inline" />
          </Link>
        </p>
      </div>

      <p className="mt-8 text-xs text-black/40">
        Questions about either option? <Link to="/contact" className="underline hover:text-black">Contact us</Link>.
      </p>
    </div>
  );
}