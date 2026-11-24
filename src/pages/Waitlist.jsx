import React from "react";
import { Link } from "react-router-dom";
import WaitlistHero from "@/components/waitlist/WaitlistHero";
import WaitlistForm from "@/components/waitlist/WaitlistForm";
import WhatsPlanned from "@/components/waitlist/WhatsPlanned";
import WaitlistFeatures from "@/components/waitlist/WaitlistFeatures";
import WaitlistPreview from "@/components/waitlist/WaitlistPreview";
import DisclaimerBanners from "@/components/shared/DisclaimerBanners";

export default function Waitlist() {
  return (
    <div className="min-h-screen bg-black">
      <DisclaimerBanners />

      {/* Employer + member entry — fixed top right */}
      <div className="fixed top-14 right-4 z-50 flex flex-wrap justify-end items-center gap-2 max-w-[calc(100vw-2rem)]">
        <a
          href="https://careercenter.gainpower.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-full bg-[#bffa30] text-black text-xs font-bold hover:bg-[#bffa30]/90 transition-colors"
        >
          Employers: Post a Job
        </a>
        <a
          href="https://careercenter.gainpower.org/jobs/"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-full bg-[#12ccf7] text-black text-xs font-bold hover:bg-[#12ccf7]/90 transition-colors"
        >
          Search Jobs
        </a>
        <a
          href="https://rootscamp.app/"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-full bg-white/5 border border-white/15 text-white/70 text-xs font-semibold hover:bg-white/10 hover:text-white transition-colors backdrop-blur-sm"
        >
          RootsCamp
        </a>
        <Link
          to="/login"
          className="px-4 py-2 rounded-full bg-white/5 border border-white/15 text-white/70 text-xs font-semibold hover:bg-white/10 hover:text-white transition-colors backdrop-blur-sm"
        >
          Approved members: Log in
        </Link>
      </div>

      <WaitlistHero />

      {/* Two columns below the hero: the waitlist form on the left, what's planned on the right */}
      <section className="bg-black px-4 sm:px-6 pb-16 sm:pb-20">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start">
          <div>
            <WaitlistForm />
          </div>
          <div>
            <WhatsPlanned />
          </div>
        </div>
      </section>

      <WaitlistFeatures />
      <WaitlistPreview />

      {/* Footer */}
      <footer className="bg-black border-t border-white/5 py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png" alt="" className="w-7 h-7 rounded-lg" />
            <span className="text-white/40 text-sm font-semibold">GAIN Power</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="/sms-privacy.html" className="text-white/50 hover:text-white text-xs underline">Privacy Policy</a>
            <a href="/sms-terms.html" className="text-white/50 hover:text-white text-xs underline">Terms and Conditions</a>
          </div>
          <p className="text-white/20 text-xs">© 2026 GAIN Power. Private beta. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}