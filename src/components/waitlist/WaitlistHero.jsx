import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { ArrowRight, CheckCircle2, Loader2, Users, Building2, MapPin } from "lucide-react";

const INPUT = "w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#bffa30]/60 placeholder:text-white/25 transition-colors";

export default function WaitlistHero() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ full_name: "", email: "", phone_number: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.full_name || !form.email || !form.phone_number) return;
    setLoading(true);
    setError("");
    try {
      await base44.entities.AccessApplication.create({
        ...form,
        status: "pending",
        why_join: "Joined from the waitlist landing page",
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message?.includes("duplicate") || err.message?.includes("already")
        ? "You're already on the waitlist!"
        : "Something went wrong. Please try again.");
    }
    setLoading(false);
  };

  if (submitted) {
    return (
      <section className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden bg-black">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#bffa30]/10 rounded-full blur-[120px]" />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="relative text-center max-w-md"
        >
          <div className="w-16 h-16 rounded-full bg-[#bffa30]/10 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-[#bffa30]" />
          </div>
          <p className="text-[10px] font-black tracking-[0.3em] text-[#bffa30] mb-3">YOU'RE ON THE LIST</p>
          <h2 className="text-3xl font-black text-white mb-4">Welcome to the movement.</h2>
          <p className="text-white/50 text-sm leading-relaxed mb-8">
            Your application is in. We're onboarding members in waves — you'll get an email the moment your spot opens up. In the meantime, tell your allies.
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => navigator.share?.({ title: "GAIN Power", text: "Join me on the GAIN Power waitlist", url: window.location.href })}
              className="px-5 py-2.5 rounded-full border border-white/15 text-white/70 text-xs font-semibold hover:bg-white/5 transition-colors"
            >
              Share with allies
            </button>
            <Link to="/login" className="px-5 py-2.5 rounded-full bg-white/5 border border-white/15 text-white/70 text-xs font-semibold hover:bg-white/10 transition-colors">
              Already have an account?
            </Link>
          </div>
        </motion.div>
      </section>
    );
  }

  return (
    <section className="relative min-h-screen flex flex-col justify-center px-4 sm:px-6 overflow-hidden bg-black">
      {/* Animated background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#bffa30]/10 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#12ccf7]/5 rounded-full blur-[120px]" />

      <div className="relative max-w-4xl mx-auto text-center pt-20">
        <div className="flex items-center justify-center gap-2 mb-10">
          <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png" alt="" className="w-9 h-9 rounded-lg" />
          <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/c0540f4fb_WhiteOfficial2023GAINPowerLogowide2500x500px.png" alt="GAIN Power" className="h-6 w-auto" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#bffa30]/10 border border-[#bffa30]/30 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#bffa30] animate-pulse" />
            <span className="text-[10px] font-black tracking-[0.25em] text-[#bffa30]">PRIVATE BETA · REQUEST ACCESS</span>
          </span>

          <h1 className="text-4xl sm:text-6xl font-black text-white leading-[1.05] mb-6">
            The home for people<br />who <span className="text-[#bffa30]">defend democracy.</span>
          </h1>
          <p className="text-white/50 text-base sm:text-lg leading-relaxed max-w-xl mx-auto mb-10">
            Jobs, consultants, community, trainings, and thought leadership — all in one place built for the progressive movement. We're onboarding in waves. Get on the list.
          </p>
        </motion.div>

        {/* Email capture */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="max-w-md mx-auto"
        >
          <form onSubmit={handleSubmit} className="bg-white/[0.04] border border-white/10 rounded-2xl p-5 space-y-3 backdrop-blur-sm">
            <input
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder="Full name"
              className={INPUT}
              required
            />
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Email address"
              className={INPUT}
              required
            />
            <input
              type="tel"
              value={form.phone_number}
              onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
              placeholder="Phone number"
              className={INPUT}
              required
            />
            {error && <p className="text-red-400 text-xs text-center font-medium">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-xl font-bold py-3.5 text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Joining...</> : <>Join the waitlist <ArrowRight className="w-4 h-4" /></>}
            </button>
            <p className="text-white/25 text-[11px] text-center">No spam. We'll only email you about your access.</p>
          </form>
        </motion.div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex items-center justify-center gap-8 mt-12"
        >
          <div className="text-center">
            <div className="flex items-center gap-1.5 text-[#bffa30]"><Users className="w-4 h-4" /><span className="text-2xl font-black text-white">1,200+</span></div>
            <span className="text-white/30 text-[10px] uppercase tracking-wider">On the waitlist</span>
          </div>
          <div className="w-px h-8 bg-white/10" />
          <div className="text-center">
            <div className="flex items-center gap-1.5 text-[#12ccf7]"><Building2 className="w-4 h-4" /><span className="text-2xl font-black text-white">300+</span></div>
            <span className="text-white/30 text-[10px] uppercase tracking-wider">Organizations</span>
          </div>
          <div className="w-px h-8 bg-white/10" />
          <div className="text-center">
            <div className="flex items-center gap-1.5 text-[#eb00b0]"><MapPin className="w-4 h-4" /><span className="text-2xl font-black text-white">40+</span></div>
            <span className="text-white/30 text-[10px] uppercase tracking-wider">States</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}