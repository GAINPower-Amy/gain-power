import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, Users, Briefcase, Building2, Landmark } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * Rotating takeover banner above the dashboard feed.
 * Cycles through the four home-page discovery cards (Make Connections,
 * Find Jobs, Browse Marketplace, Browse Organizations). Each slide is a
 * full-width takeover styled as a neo-brutalist card. Designed so a paid
 * "Promoted" slide can be injected later in the same slot.
 */
const SLIDES = [
  {
    eyebrow: "Connect",
    title: "Make Connections",
    sub: "Meet progressive professionals and grow your network.",
    cta: { label: "Find People", to: "/people" },
    accent: "#12ccf7",
    Icon: Users,
    iconColor: "text-black",
  },
  {
    eyebrow: "Opportunity",
    title: "Find Jobs",
    sub: "Explore roles across campaigns, nonprofits, and movement organizations.",
    cta: { label: "Browse Jobs", to: "/jobs" },
    accent: "#bffa30",
    Icon: Briefcase,
    iconColor: "text-black",
  },
  {
    eyebrow: "Build Power",
    title: "Browse Political Marketplace",
    sub: "Consultants, products and services, tools, technology, vendors.",
    cta: { label: "Browse Services", to: "/marketplace" },
    accent: "#eb00b0",
    Icon: Building2,
    iconColor: "text-white",
  },
  {
    eyebrow: "Discover",
    title: "Browse Organizations",
    sub: "Find government, political organizations, nonprofits, businesses, and media.",
    cta: { label: "Browse Organizations", to: "/directory" },
    accent: "#00bf63",
    Icon: Landmark,
    iconColor: "text-white",
  },
];

const BG_VIDEO =
  "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/GainPowerhomepagevideo.mp4";

export default function MovementMomentStrip() {
  const [idx, setIdx] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % SLIDES.length), 5500);
    return () => clearInterval(t);
  }, [reduce]);

  const s = SLIDES[idx];

  return (
    <div className="relative rounded-2xl overflow-hidden border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] min-h-[180px]">
      {/* Background video (same as logged-out home hero) */}
      <div className="absolute inset-0">
        <video
          src={BG_VIDEO}
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover object-center grayscale opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-black/85 via-black/65 to-black/50" />
        <div
          className="absolute inset-0 opacity-20"
          style={{ background: `linear-gradient(135deg, ${s.accent}, transparent 60%)` }}
        />
      </div>

      {/* Content */}
      <div className="relative px-6 py-7 sm:px-10 sm:py-9 flex items-center gap-6 min-h-[180px]">
        {/* Icon badge */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`icon-${idx}`}
            initial={reduce ? false : { opacity: 0, scale: 0.8, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.4 }}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl border-2 border-black flex items-center justify-center shrink-0 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)]"
            style={{ background: s.accent }}
          >
            <s.Icon className={`w-7 h-7 sm:w-8 sm:h-8 ${s.iconColor}`} />
          </motion.div>
        </AnimatePresence>

        {/* Text + CTA */}
        <div className="flex-1 min-w-0 max-w-2xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="relative flex h-2.5 w-2.5">
              {!reduce && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: s.accent }} />
              )}
              <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ background: s.accent }} />
            </span>
            <AnimatePresence mode="wait">
              <motion.span
                key={`eyebrow-${idx}`}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: 0.4 }}
                className="text-[10px] font-black tracking-[0.25em] uppercase"
                style={{ color: s.accent }}
              >
                {s.eyebrow}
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
              className="text-xl sm:text-2xl font-black uppercase tracking-tight text-white leading-[1.08] mb-1.5"
            >
              {s.title}
            </motion.h2>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.p
              key={`sub-${idx}`}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="text-sm text-white/75 font-medium mb-4 max-w-md"
            >
              {s.sub}
            </motion.p>
          </AnimatePresence>

          <Link
            to={s.cta.to}
            className="inline-flex items-center gap-1.5 text-black px-5 py-2.5 rounded-full font-bold uppercase tracking-wider text-[11px] border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] transition-all"
            style={{ background: s.accent }}
          >
            {s.cta.label} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Pagination dots */}
        <div className="hidden sm:flex flex-col gap-1.5 shrink-0">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              aria-label={`Go to slide ${i + 1}`}
              className="rounded-full transition-all"
              style={{
                height: 6,
                width: i === idx ? 24 : 6,
                background: i === idx ? s.accent : "rgba(255,255,255,0.3)",
              }}
            />
          ))}
        </div>
      </div>

      {/* Mobile dots */}
      <div className="sm:hidden absolute bottom-3 right-4 flex gap-1.5">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            aria-label={`Go to slide ${i + 1}`}
            className="rounded-full transition-all"
            style={{
              height: 6,
              width: i === idx ? 24 : 6,
              background: i === idx ? s.accent : "rgba(255,255,255,0.3)",
            }}
          />
        ))}
      </div>
    </div>
  );
}