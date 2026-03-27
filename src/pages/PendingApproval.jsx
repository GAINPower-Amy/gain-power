import React from "react";
import { base44 } from "@/api/base44Client";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PendingApproval() {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center px-4 text-white">
      <div className="text-center max-w-md">
        {/* Animated pulse ring */}
        <div className="relative w-20 h-20 mx-auto mb-8">
          <div className="absolute inset-0 rounded-full bg-[#bffa30]/20 animate-ping" />
          <div className="absolute inset-2 rounded-full bg-[#bffa30]/10 border-2 border-[#bffa30]/40 flex items-center justify-center">
            <Sparkles className="w-7 h-7 text-[#bffa30]" />
          </div>
        </div>

        <p className="text-[10px] font-black tracking-[0.35em] text-[#bffa30] mb-3">BETA · EARLY ACCESS</p>
        <h1 className="text-3xl font-black mb-4">You're on the list.</h1>
        <p className="text-white/50 text-sm leading-relaxed mb-8">
          GAIN Power is in private beta and we're onboarding members in waves. You're in the queue — we'll send you an email as soon as your spot is ready. Hang tight!
        </p>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-8 text-left space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-[#bffa30] flex items-center justify-center shrink-0">
              <span className="text-black text-[10px] font-black">✓</span>
            </div>
            <span className="text-sm text-white/70">Application received</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-[#bffa30] flex items-center justify-center shrink-0">
              <span className="text-black text-[10px] font-black">✓</span>
            </div>
            <span className="text-sm text-white/70">Account created &amp; reserved</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full border-2 border-white/20 flex items-center justify-center shrink-0">
              <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
            </div>
            <span className="text-sm text-white/30">Awaiting your wave invite…</span>
          </div>
        </div>

        <p className="text-white/25 text-xs mb-6">Questions? Reach us at <a href="mailto:info@gainpower.org" className="underline hover:text-white/60">info@gainpower.org</a></p>

        <Button onClick={() => base44.auth.logout()} variant="ghost" className="text-white/30 hover:text-white rounded-full text-xs">
          Sign out
        </Button>
      </div>
    </div>
  );
}