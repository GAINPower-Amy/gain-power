import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

const INPUT = "w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#12ccf7]/60 placeholder:text-white/25 transition-colors";

export default function WaitlistHero() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", phone_number: "", organization: "", state: "", wants_beta_invite: false });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.first_name || !form.last_name || !form.email || !form.phone_number) return;
    setLoading(true);
    setError("");
    try {
      await base44.entities.AccessApplication.create({
        full_name: `${form.first_name} ${form.last_name}`.trim(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim(),
        phone_number: form.phone_number.trim(),
        organization: form.organization.trim(),
        state: form.state.trim(),
        wants_beta_invite: form.wants_beta_invite,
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
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#12ccf7]/10 rounded-full blur-[120px]" />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="relative text-center max-w-md"
        >
          <div className="w-16 h-16 rounded-full bg-[#12ccf7]/10 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-[#12ccf7]" />
          </div>
          <p className="text-[10px] font-black tracking-[0.3em] text-[#12ccf7] mb-3">YOU'RE ON THE LIST</p>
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
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#12ccf7]/10 rounded-full blur-[120px] animate-pulse" />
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
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#12ccf7]/10 border border-[#12ccf7]/30 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#12ccf7] animate-pulse" />
            <span className="text-[10px] font-black tracking-[0.25em] text-[#12ccf7]">PRIVATE BETA · REQUEST ACCESS</span>
          </span>

          <h1 className="text-4xl sm:text-6xl font-black text-white leading-[1.05] mb-6">
            The home for people<br />who <span className="text-[#12ccf7]">defend democracy.</span>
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
            <div className="grid grid-cols-2 gap-3">
              <input
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                placeholder="First name"
                className={INPUT}
                required
              />
              <input
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                placeholder="Last name"
                className={INPUT}
                required
              />
            </div>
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
            <input
              value={form.organization}
              onChange={(e) => setForm({ ...form, organization: e.target.value })}
              placeholder="Organization (campaign, nonprofit, PAC, etc.)"
              className={INPUT}
            />
            <input
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              placeholder="State (e.g. NY, CA, TX)"
              className={INPUT}
            />
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.wants_beta_invite}
                onChange={(e) => setForm({ ...form, wants_beta_invite: e.target.checked })}
                className="mt-0.5 w-4 h-4 rounded border-white/30 bg-white/5 accent-[#12ccf7] shrink-0"
              />
              <span className="text-white/60 text-xs leading-relaxed">
                Yes — invite me to the beta site so I can start exploring and testing early.
              </span>
            </label>
            {error && <p className="text-red-400 text-xs text-center font-medium">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-xl font-bold py-3.5 text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Joining...</> : <>Join the waitlist <ArrowRight className="w-4 h-4" /></>}
            </button>
            <p className="text-white/25 text-[11px] text-center">No spam. We'll only email you about your access.</p>
          </form>
        </motion.div>

      </div>
    </section>
  );
}