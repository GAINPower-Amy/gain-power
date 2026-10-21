import React from "react";
import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";

// Real democracy.university metadata (hero copy + hero background image).
// The site is a GAIN Power training platform; this is an honest preview linking out.
const DEMOCRACY_U = {
  url: "https://democracy.university",
  title: "Democracy University",
  tagline:
    "A training and education platform created by GAIN Power that equips activists, organizers, creators, union members, local leaders, and everyday citizens with the skills to fight back.",
  image:
    "https://media.base44.com/images/public/6a31b70c81881a9027715e7b/4b7e47071_D819B095-D24F-41D2-A10F-0C8AD8566CA6_1_105_c.jpeg",
};

export default function DemocracyUniversityEmbed() {
  return (
    <section className="relative overflow-hidden py-16 px-4 bg-gradient-to-br from-[#0a1230] to-[#142a6b]">
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/3 w-80 h-80 rounded-full blur-[140px] bg-[#144fd9]/20" />
        <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full blur-[120px] bg-[#bffa30]/10" />
      </div>

      <div className="relative max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
            Learn more about Democracy University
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
              <span className="w-2 h-2 rounded-full bg-[#bffa30]" />
              <span className="text-white/90 text-sm font-bold">{DEMOCRACY_U.title}</span>
            </div>
            <a
              href={DEMOCRACY_U.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/40 text-xs font-semibold hover:text-white/70 transition-colors"
            >
              democracy.university ↗
            </a>
          </div>

          <a
            href={DEMOCRACY_U.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block group"
          >
            <div className="relative overflow-hidden border-b border-white/5">
              <img
                src={DEMOCRACY_U.image}
                alt={`${DEMOCRACY_U.title} preview`}
                className="w-full aspect-[1200/630] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#144fd9]/80 via-black/40 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#bffa30]" />
                <span className="text-white text-sm font-bold">{DEMOCRACY_U.title}</span>
              </div>
            </div>
          </a>

          <div className="px-5 py-4">
            <p className="text-white/65 text-sm leading-relaxed">{DEMOCRACY_U.tagline}</p>
          </div>

          <div className="px-5 pb-5">
            <a
              href={DEMOCRACY_U.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex w-full items-center justify-center gap-2 bg-[#bffa30] text-black px-5 py-3 rounded-full font-black uppercase tracking-wider text-xs hover:bg-[#bffa30]/90 transition-all hover:scale-[1.01]"
            >
              Open Democracy University
              <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}