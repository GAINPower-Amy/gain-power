import React from "react";
import { motion } from "framer-motion";

export default function WaitlistHero() {
  return (
    <section className="relative flex flex-col justify-center px-4 sm:px-6 overflow-hidden bg-black">
      {/* Animated background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#12ccf7]/10 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#12ccf7]/5 rounded-full blur-[120px]" />

      <div className="relative max-w-4xl mx-auto text-center pt-20 pb-10">
        <div className="flex items-center justify-center gap-2 mb-10">
          <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png" alt="" className="w-9 h-9 rounded-lg" />
          <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/c0540f4fb_WhiteOfficial2023GAINPowerLogowide2500x500px.png" alt="GAIN Power" className="h-6 w-auto" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#12ccf7]/10 border border-[#12ccf7]/30 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#12ccf7] animate-pulse" />
            <span className="text-[10px] font-black tracking-[0.25em] text-[#12ccf7]">PRIVATE BETA · REQUEST ACCESS</span>
          </span>

          <h1 className="text-4xl sm:text-6xl font-black text-white leading-[1.05] mb-6">
            The home for people<br />who <span className="text-[#12ccf7]">defend democracy.</span>
          </h1>
          <p className="text-white/50 text-base sm:text-lg leading-relaxed max-w-xl mx-auto">
            Jobs, consultants, community, trainings, and thought leadership — all in one place built for the progressive movement. We're onboarding in waves. Get on the list.
          </p>
        </motion.div>
      </div>
    </section>
  );
}