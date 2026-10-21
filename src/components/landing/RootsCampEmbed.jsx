import React from "react";
import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";

// Real rootscamp.app metadata (og:title / og:description / og:image).
// The site sets X-Frame-Options: DENY and ships no public feed, so we render an
// honest preview card linking out to the live site.
const ROOTSCAMP = {
  url: "https://rootscamp.app",
  title: "RootsCamp",
  tagline:
    "A decentralized network platform for organizing post-election unconferences, equipping local leaders with toolkits, and archiving grassroots lessons in a shared national commons.",
  image:
    "https://media.base44.com/images/public/6a6859971c3bc638ff49f4b6/933ee2fd9_Rootscampsocial2026.png/v1/fill/w_1200,h_630/933ee2fd9_Rootscampsocial2026.png",
};

export default function RootsCampEmbed() {
  return (
    <section className="relative overflow-hidden py-16 px-4 bg-gradient-to-br from-[#0d050d] to-[#240a1d]">
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-80 h-80 rounded-full blur-[140px] bg-[#ff00d4]/10" />
        <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full blur-[120px] bg-[#12ccf7]/10" />
      </div>

      <div className="relative max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
            Learn more about RootsCamp(s)
          </h2>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="bg-[#161616] rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#ff00d4]" />
              <span className="text-white/90 text-sm font-bold">{ROOTSCAMP.title}</span>
            </div>
            <a
              href={ROOTSCAMP.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/40 text-xs font-semibold hover:text-white/70 transition-colors"
            >
              rootscamp.app ↗
            </a>
          </div>

          <a
            href={ROOTSCAMP.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block group"
          >
            <div className="relative overflow-hidden border-b border-white/5">
              <img
                src={ROOTSCAMP.image}
                alt={`${ROOTSCAMP.title} preview`}
                className="w-full aspect-[1200/630] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#ff00d4]" />
                <span className="text-white text-sm font-bold">{ROOTSCAMP.title}</span>
              </div>
            </div>
          </a>

          <div className="px-5 py-4">
            <p className="text-white/65 text-sm leading-relaxed">{ROOTSCAMP.tagline}</p>
          </div>

          <div className="px-5 pb-5">
            <a
              href={ROOTSCAMP.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex w-full items-center justify-center gap-2 bg-[#bffa30] text-black px-5 py-3 rounded-full font-black uppercase tracking-wider text-xs hover:bg-[#bffa30]/90 transition-all hover:scale-[1.01]"
            >
              Open RootsCamp
              <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}