import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { CheckCircle2, Key, FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function Apply() {
  const [mode, setMode] = useState("choose"); // choose | code | apply
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [codeSuccess, setCodeSuccess] = useState(false);
  const [form, setForm] = useState({ full_name: "", email: "", current_role: "", organization: "", why_join: "", how_heard: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleCodeSubmit = async (e) => {
    e.preventDefault();
    setCodeError("");
    const code = codeInput.trim().toUpperCase();
    const results = await base44.entities.AccessCode.filter({ code, is_active: true });
    if (!results.length) {
      setCodeError("That code isn't valid or has been deactivated.");
      return;
    }
    const ac = results[0];
    if (ac.max_uses && ac.used_count >= ac.max_uses) {
      setCodeError("This code has reached its maximum uses.");
      return;
    }
    // Increment use count
    await base44.entities.AccessCode.update(ac.id, { used_count: (ac.used_count || 0) + 1 });
    // Store in localStorage so layout/profile creation can detect it
    localStorage.setItem("gainpower_bypass_code", code);
    setCodeSuccess(true);
  };

  const handleAppSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await base44.entities.AccessApplication.create({ ...form, status: "pending" });
    setSubmitted(true);
    setSubmitting(false);
  };

  if (submitted) return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <CheckCircle2 className="w-12 h-12 text-[#bffa30] mx-auto mb-4" />
        <h2 className="text-2xl font-black text-white mb-2">Application Submitted!</h2>
        <p className="text-white/50 text-sm">We'll review your application and reach out within a few days. Once approved, you'll receive an invitation to create your account.</p>
      </div>
    </div>
  );

  if (codeSuccess) return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <CheckCircle2 className="w-12 h-12 text-[#bffa30] mx-auto mb-4" />
        <h2 className="text-2xl font-black text-white mb-2">Code Accepted!</h2>
        <p className="text-white/50 text-sm mb-6">Your code checks out — you're jumping the queue. Sign in or create your account to get started.</p>
        <Button onClick={() => base44.auth.redirectToLogin()} className="bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full px-8 font-bold">
          Continue to Sign In <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-10 justify-center">
          <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png" alt="GAIN Power" className="w-8 h-8 rounded-lg" />
          <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/c0540f4fb_WhiteOfficial2023GAINPowerLogowide2500x500px.png" alt="GAIN Power" className="h-5 w-auto" />
        </div>
        <p className="text-center text-[10px] font-black tracking-[0.35em] text-[#bffa30] mb-6">PRIVATE BETA · LIMITED ACCESS</p>

        {mode === "choose" && (
          <div>
            <h1 className="text-3xl font-black text-center mb-2">Join GAIN Power</h1>
            <p className="text-white/50 text-center text-sm mb-10">A community for pro-democracy professionals. Apply to join or enter an access code if you have one.</p>
            <div className="space-y-4">
              <button onClick={() => setMode("code")}
                className="w-full border-2 border-[#bffa30]/40 rounded-2xl p-6 text-left hover:border-[#bffa30] transition-colors group">
                <div className="flex items-center gap-3 mb-1">
                  <Key className="w-5 h-5 text-[#bffa30]" />
                  <span className="font-bold text-lg">I have an access code</span>
                </div>
                <p className="text-white/40 text-sm pl-8">Enter your invite code or coupon to skip the application and join immediately.</p>
              </button>
              <button onClick={() => setMode("apply")}
                className="w-full border-2 border-white/10 rounded-2xl p-6 text-left hover:border-white/30 transition-colors group">
                <div className="flex items-center gap-3 mb-1">
                  <FileText className="w-5 h-5 text-white/60" />
                  <span className="font-bold text-lg">Submit an application</span>
                </div>
                <p className="text-white/40 text-sm pl-8">Request early access — we're onboarding members in waves and will reach out by email.</p>
              </button>
            </div>
            <p className="text-center text-white/30 text-xs mt-8">
              Already have an account? <button onClick={() => base44.auth.redirectToLogin()} className="underline hover:text-white">Sign in →</button>
            </p>
          </div>
        )}

        {mode === "code" && (
          <div>
            <button onClick={() => setMode("choose")} className="text-white/40 text-sm mb-6 hover:text-white">← Back</button>
            <h2 className="text-2xl font-black mb-2">Enter Access Code</h2>
            <p className="text-white/50 text-sm mb-6">Enter the invite code or coupon you received from GAIN Power.</p>
            <form onSubmit={handleCodeSubmit} className="space-y-4">
              <input
                value={codeInput}
                onChange={e => setCodeInput(e.target.value.toUpperCase())}
                placeholder="e.g. GAIN2026"
                className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-3 text-white font-mono text-lg tracking-widest focus:outline-none focus:border-[#bffa30] placeholder:text-white/20 placeholder:tracking-normal placeholder:font-sans uppercase"
                required
              />
              {codeError && <p className="text-red-400 text-sm">{codeError}</p>}
              <Button type="submit" className="w-full bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full font-bold py-3">
                Verify Code
              </Button>
            </form>
          </div>
        )}

        {mode === "apply" && (
          <div>
            <button onClick={() => setMode("choose")} className="text-white/40 text-sm mb-6 hover:text-white">← Back</button>
            <h2 className="text-2xl font-black mb-2">Apply to Join</h2>
            <p className="text-white/50 text-sm mb-6">We're in private beta and onboarding in waves. Drop your info and we'll email you when your spot opens up.</p>
            <form onSubmit={handleAppSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-white/60 text-xs mb-1 block">Full Name *</Label>
                  <input value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} required
                    className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-white/50" />
                </div>
                <div>
                  <Label className="text-white/60 text-xs mb-1 block">Email *</Label>
                  <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required
                    className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-white/50" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-white/60 text-xs mb-1 block">Current Role</Label>
                  <input value={form.current_role} onChange={e => setForm({...form, current_role: e.target.value})}
                    className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-white/50" />
                </div>
                <div>
                  <Label className="text-white/60 text-xs mb-1 block">Organization</Label>
                  <input value={form.organization} onChange={e => setForm({...form, organization: e.target.value})}
                    className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-white/50" />
                </div>
              </div>
              <div>
                <Label className="text-white/60 text-xs mb-1 block">Why do you want to join GAIN Power? *</Label>
                <textarea value={form.why_join} onChange={e => setForm({...form, why_join: e.target.value})} required rows={3}
                  className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-white/50 resize-none" />
              </div>
              <div>
                <Label className="text-white/60 text-xs mb-1 block">How did you hear about us?</Label>
                <input value={form.how_heard} onChange={e => setForm({...form, how_heard: e.target.value})}
                  className="w-full bg-white/5 border border-white/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-white/50" />
              </div>
              <Button type="submit" disabled={submitting} className="w-full bg-white text-black hover:bg-white/90 rounded-full font-bold py-3">
                {submitting ? "Submitting…" : "Submit Application →"}
              </Button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}