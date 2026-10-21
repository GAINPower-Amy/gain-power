import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Briefcase, Mail } from "lucide-react";
import RootsCampEmbed from "@/components/landing/RootsCampEmbed";

export default function Landing() {
  return (
    <div className="min-h-screen bg-black flex flex-col">
      {/* Career center banner */}
      <a
        href="https://careercenter.gainpower.org/"
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full bg-[#12ccf7] text-black text-center px-4 py-2.5 text-sm font-semibold hover:bg-[#12ccf7]/90 transition-colors"
      >
        🛠️ We're building something new here. In the meantime, our{" "}
        <span className="underline font-bold">Career Center is live and fully functioning</span>
        {" "}→
      </a>

      {/* Member login — fixed top right */}
      <Link
        to="/login"
        className="fixed top-12 right-4 z-50 px-4 py-2 rounded-full bg-white/5 border border-white/15 text-white/70 text-xs font-semibold hover:bg-white/10 hover:text-white transition-colors backdrop-blur-sm"
      >
        Approved members: Log in
      </Link>

      {/* HERO */}
      <section className="flex-1 relative overflow-hidden flex items-center">
        {/* Glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#12ccf7]/15 blur-[120px] rounded-full" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#bffa30]/10 blur-[120px] rounded-full" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-20 text-center">
          {/* Logo lockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="flex items-center justify-center gap-3 mb-10"
          >
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png"
              alt="GAIN Power"
              className="w-12 h-12 rounded-lg object-cover"
            />
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/c0540f4fb_WhiteOfficial2023GAINPowerLogowide2500x500px.png"
              alt="GAIN Power"
              className="h-7 w-auto"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-4 py-1.5 mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-[#12ccf7] animate-pulse" />
            <span className="text-[#12ccf7] text-[10px] font-bold tracking-widest uppercase">
              Leadership Network for Democracy
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-5xl md:text-7xl font-black text-white tracking-tight leading-[1.02] mb-8 uppercase"
          >
            Power the people<br />
            who power<br />
            <span className="text-[#12ccf7]">democracy.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="text-lg md:text-xl text-white/70 leading-relaxed mb-12 max-w-2xl mx-auto font-medium"
          >
            GAIN Power is the home for progressive campaign staff, organizers, nonprofit leaders,
            and activists. One community to find opportunities, share knowledge, and build the movement.
          </motion.p>

          {/* Primary CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex flex-col items-center gap-6"
          >
            <Link
              to="/waitlist"
              className="group inline-flex items-center gap-3 bg-[#bffa30] text-black px-10 py-4 rounded-full font-black uppercase tracking-wider text-sm hover:bg-[#bffa30]/90 transition-all hover:scale-105 shadow-[0_0_40px_rgba(191,250,48,0.3)]"
            >
              Join the waitlist
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>

            {/* Secondary actions */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <a
                href="https://careercenter.gainpower.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-white/15 text-white/80 text-xs font-semibold hover:bg-white/10 hover:text-white transition-colors"
              >
                <Briefcase className="w-4 h-4" />
                Browse jobs in the Career Center
              </a>
              <a
                href="https://gainpower.substack.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-white/15 text-white/80 text-xs font-semibold hover:bg-white/10 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4" />
                Get the newsletter
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Value strip */}
      <section className="bg-white/5 border-t border-white/5 py-16 px-4">
        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          {[
            { label: "Connect", copy: "Meet progressive professionals and grow your network." },
            { label: "Find Work", copy: "Jobs, gigs, and roles across campaigns and organizations." },
            { label: "Build Power", copy: "Knowledge, training, and the tools to win." },
          ].map((item) => (
            <div key={item.label} className="px-4">
              <h3 className="text-[#12ccf7] text-xs font-black uppercase tracking-widest mb-3">{item.label}</h3>
              <p className="text-white/60 text-sm leading-relaxed">{item.copy}</p>
            </div>
          ))}
        </div>
      </section>

      {/* RootsCamp embed — talent crisis section */}
      <RootsCampEmbed />

      {/* Footer */}
      <footer className="bg-black border-t border-white/5 py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png"
              alt=""
              className="w-7 h-7 rounded-lg"
            />
            <span className="text-white/40 text-sm font-semibold">GAIN Power</span>
          </div>
          <p className="text-white/20 text-xs">© 2026 GAIN Power. Private beta. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}