import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ExternalLink } from "lucide-react";

// Real rootscamp.app metadata (og:title / og:description / og:image).
// The site sets X-Frame-Options: DENY and ships no public feed, so we render an
// honest preview card linking out to the live site rather than a fake feed.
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
    <section
      className="relative overflow-hidden py-20 px-4"
      style={{
        background: "linear-gradient(135deg, #0d050d 0%, #240a1d 100%)",
      }}
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-80 h-80 rounded-full blur-[140px] bg-[#ff00d4]/10" />
        <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full blur-[120px] bg-[#12ccf7]/10" />
      </div>

      <div className="relative max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Narrative — left */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center gap-2 mb-5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff00d4]" />
            <span className="text-white text-[11px] font-black tracking-[0.25em] uppercase">
              Our Talent Crisis
            </span>
          </div>

          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-[1.05] mb-6">
            Our movement has a talent crisis — <span className="text-[#ff00d4]">all year long.</span>
          </h2>

          <p className="text-white/60 text-base md:text-lg leading-relaxed mb-8 max-w-xl">
            Campaigns hire in bursts, burn people out, and let them go. Organizations can't find
            staff when they need them. Talented operatives leave the movement because there's no
            stable path — no permanent home where their skills, experience, and networks compound
            year over year.
          </p>

          <div className="border-l-2 border-[#12ccf7] pl-5 mb-8">
            <p className="text-white/80 text-base md:text-lg leading-relaxed font-medium">
              Democracy depends on people — but those doing the work are recruited, trained, and
              supported through a fragmented system.
            </p>
          </div>

          <p className="text-white/70 text-base md:text-lg leading-relaxed mb-10 max-w-xl">
            GAIN Power connects that system — linking talent, organizations, training, standards,
            recognition, and community into one permanent infrastructure for the people who power
            democracy.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/waitlist"
              className="group inline-flex items-center gap-2 bg-[#bffa30] text-black px-6 py-3 rounded-full font-black uppercase tracking-wider text-xs hover:bg-[#bffa30]/90 transition-all hover:scale-105"
            >
              Join the waitlist
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/rootscamp"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/5 border border-white/15 text-white/80 text-xs font-semibold hover:bg-white/10 hover:text-white transition-colors"
            >
              Explore RootsCamp →
            </Link>
          </div>
        </motion.div>

        {/* Social feed embed — right */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-[#161616] rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#ff00d4]" />
              <span className="text-white/90 text-sm font-bold">RootsCamp Feed</span>
            </div>
            <a
              href="https://rootscamp.app/"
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