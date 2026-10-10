import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const MESSAGES = [
  {
    eyebrow: "The Movement",
    headline: "We power the people who power democracy.",
    sub: "One network for organizers, advocates, and leaders refusing to sit this out.",
    cta: { label: "Our Story", to: "/our-story" },
  },
  {
    eyebrow: "Connect",
    headline: "Your next ally is one conversation away.",
    sub: "Build real relationships with progressive operatives across the country.",
    cta: { label: "Find People", to: "/people" },
  },
  {
    eyebrow: "Opportunity",
    headline: "Find your lane in the democracy workforce.",
    sub: "Roles across campaigns, nonprofits, and movement organizations.",
    cta: { label: "Browse Jobs", to: "/jobs" },
  },
  {
    eyebrow: "Build Power",
    headline: "Organize. Mobilize. Win. Together.",
    sub: "Share knowledge, lift up talent, and grow the movement every day.",
    cta: { label: "Join the Feed", to: "/ActivityFeed" },
  },
];

const BG_IMAGE =
  "https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?q=80&w=2000&auto=format&fit=crop";

export default function MovementMomentStrip() {
  const [idx, setIdx] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % MESSAGES.length), 5500);
    return () => clearInterval(t);
  }, [reduce]);

  const m = MESSAGES[idx];

  return (
    <div className="relative rounded-2xl overflow-hidden border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] min-h-[210px]">
      {/* Background image with optional ken-burns drift */}
      <div className="absolute inset-0">
        <img
          src={BG_IMAGE}
          alt=""
          aria-hidden="true"
          className={`w-full h-full object-cover ${reduce ? "" : "animate-[kenburns_18s_ease-in-out_infinite_alternate]"}`}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black/85 via-black/65 to-[#eb00b0]/30" />
      </div>

      {/* Content */}
      <div className="relative px-6 py-8 sm:px-10 sm:py-10 flex flex-col justify-center min-h-[210px] max-w-2xl">
        <div className="flex items-center gap-2 mb-3">
          <span className="relative flex h-2.5 w-2.5">
            {!reduce && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#12ccf7] opacity-75" />
            )}
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#12ccf7]" />
          </span>
          <AnimatePresence mode="wait">
            <motion.span
              key={`eyebrow-${idx}`}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.4 }}
              className="text-[10px] font-black tracking-[0.25em] uppercase text-[#12ccf7]"
            >
              {m.eyebrow}
            </motion.span>
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait">
          <motion.h2
            key={`head-${idx}`}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.45 }}
            className="text-2xl sm:text-[2rem] font-black uppercase tracking-tight text-white leading-[1.08] mb-2"
          >
            {m.headline}
          </motion.h2>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.p
            key={`sub-${idx}`}
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="text-sm text-white/75 font-medium mb-5 max-w-md"
          >
            {m.sub}
          </motion.p>
        </AnimatePresence>

        <div className="flex items-center gap-4">
          <Link
            to={m.cta.to}
            className="inline-flex items-center gap-1.5 bg-[#bffa30] text-black px-5 py-2.5 rounded-full font-bold uppercase tracking-wider text-[11px] border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all"
          >
            {m.cta.label} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <div className="flex gap-1.5">
            {MESSAGES.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === idx ? "w-6 bg-[#12ccf7]" : "w-1.5 bg-white/30 hover:bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}