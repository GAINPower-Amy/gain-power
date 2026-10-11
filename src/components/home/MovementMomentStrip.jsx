import React, { useState, useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * Clean rotating discovery banner above the dashboard feed.
 * Cycles through the four home-page discovery cards over the shared
 * hero video. Designed so a paid "Promoted" slide can be injected later.
 */
const SLIDES = [
  {
    title: "Make Connections",
    cta: { label: "Find People", to: "/people" },
    accent: "#12ccf7",
    img: "https://media.base44.com/images/public/698df6f8e4033c78a98bc691/cd6e5a8ce_generated_image.png",
  },
  {
    title: "Find Jobs",
    cta: { label: "Browse Jobs", to: "/jobs" },
    accent: "#bffa30",
    img: "https://media.base44.com/images/public/698df6f8e4033c78a98bc691/68f6071dc_generated_image.png",
  },
  {
    title: "Browse the Marketplace",
    cta: { label: "Browse Services", to: "/marketplace" },
    accent: "#eb00b0",
    img: "https://media.base44.com/images/public/698df6f8e4033c78a98bc691/7b9ce1cfa_generated_image.png",
  },
  {
    title: "Browse Organizations",
    cta: { label: "Browse Directory", to: "/directory" },
    accent: "#00bf63",
    img: "https://media.base44.com/images/public/698df6f8e4033c78a98bc691/3af0c2406_generated_image.png",
  },
];

export default function MovementMomentStrip() {
  const [idx, setIdx] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % SLIDES.length), 5000);
    return () => clearInterval(t);
  }, [reduce]);

  const s = SLIDES[idx];

  return (
    <div className="relative rounded-xl overflow-hidden h-[120px] sm:h-[140px]">
      {/* Background photo per slide */}
      <img
        key={idx}
        src={s.img}
        alt=""
        className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
      />
      <div className="absolute inset-0 bg-black/60" />

      {/* Content — centered, minimal */}
      <div className="relative h-full flex items-center justify-between px-6 sm:px-10">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 mb-1">
            <span
              className="w-2 h-2 rounded-full shrink-0 transition-colors duration-500"
              style={{ background: s.accent }}
            />
            <span className="text-[9px] font-bold tracking-[0.25em] uppercase text-white/50 transition-colors duration-500">
              Discover
            </span>
          </div>
          <h2 className="text-lg sm:text-2xl font-semibold text-white leading-tight transition-colors duration-500">
            {s.title}
          </h2>
        </div>

        <Link
          to={s.cta.to}
          className="shrink-0 inline-flex items-center gap-1.5 text-black px-4 py-2 rounded-lg font-semibold text-xs transition-all hover:opacity-90"
          style={{ background: s.accent }}
        >
          {s.cta.label}
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Pagination dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
        {SLIDES.map((slide, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            aria-label={`Go to slide ${i + 1}`}
            className="rounded-full transition-all duration-300"
            style={{
              height: 4,
              width: i === idx ? 20 : 4,
              background: i === idx ? s.accent : "rgba(255,255,255,0.35)",
            }}
          />
        ))}
      </div>
    </div>
  );
}