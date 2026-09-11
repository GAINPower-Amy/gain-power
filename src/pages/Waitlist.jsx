import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import WaitlistHero from "@/components/waitlist/WaitlistHero";
import WaitlistFeatures from "@/components/waitlist/WaitlistFeatures";
import WaitlistPreview from "@/components/waitlist/WaitlistPreview";
import GeoBlockedScreen from "@/components/waitlist/GeoBlockedScreen";

export default function Waitlist() {
  const [geoStatus, setGeoStatus] = useState("checking"); // checking | allowed | blocked
  const [countryCode, setCountryCode] = useState("");

  useEffect(() => {
    (async () => {
      // A stored access code skips the geo gate (named exceptions).
      if (localStorage.getItem("gainpower_bypass_code")) {
        setGeoStatus("allowed");
        return;
      }
      // Authenticated users (members/admins) never hit the geo gate.
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (isAuth) {
          setGeoStatus("allowed");
          return;
        }
      } catch {
        // proceed to geo check if auth lookup fails
      }
      try {
        // Fail open if the geo lookup is slow or unreachable (e.g. preview crawlers,
        // restricted networks) rather than trapping the visitor behind the block screen.
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 3500);
        const res = await fetch("https://ipwho.is/", { signal: controller.signal });
        clearTimeout(timeout);
        const data = await res.json();
        if (data && data.success !== false && data.country_code) {
          setCountryCode(data.country_code);
          // Allowed regions: United States and Rwanda (staff exceptions).
          setGeoStatus(["US", "RW"].includes(data.country_code) ? "allowed" : "blocked");
        } else {
          setGeoStatus("allowed"); // fail open if lookup returns no usable country
        }
      } catch {
        setGeoStatus("allowed"); // fail open on network error or timeout
      }
    })();
  }, []);

  if (geoStatus === "checking") {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (geoStatus === "blocked") {
    return <GeoBlockedScreen countryCode={countryCode} onBypass={() => setGeoStatus("allowed")} />;
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Career center banner — the job board is live while the platform is built */}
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

      {/* Employer + member entry — fixed top right */}
      <div className="fixed top-12 right-4 z-50 flex items-center gap-2">
        <a
          href="https://careercenter.gainpower.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-full bg-[#bffa30] text-black text-xs font-bold hover:bg-[#bffa30]/90 transition-colors"
        >
          Employers: Post a Job
        </a>
        <Link
          to="/login"
          className="px-4 py-2 rounded-full bg-white/5 border border-white/15 text-white/70 text-xs font-semibold hover:bg-white/10 hover:text-white transition-colors backdrop-blur-sm"
        >
          Approved members: Log in
        </Link>
      </div>

      <WaitlistHero />
      <WaitlistFeatures />
      <WaitlistPreview />

      {/* Final CTA */}
      <section className="bg-black py-24 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-[#bffa30]/5 blur-[100px] rounded-full" />
            <div className="relative">
              <h2 className="text-3xl sm:text-5xl font-black text-white mb-6">Your move.</h2>
              <p className="text-white/50 text-lg leading-relaxed mb-10 max-w-md mx-auto">
                The movement is building. Don't watch from the sidelines — get on the list and be part of it.
              </p>
              <a
                href="#top"
                onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#bffa30] text-black font-bold text-sm hover:bg-[#bffa30]/90 transition-colors"
              >
                Join the waitlist <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-black border-t border-white/5 py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png" alt="" className="w-7 h-7 rounded-lg" />
            <span className="text-white/40 text-sm font-semibold">GAIN Power</span>
          </div>
          <p className="text-white/20 text-xs">© 2026 GAIN Power. Private beta. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}