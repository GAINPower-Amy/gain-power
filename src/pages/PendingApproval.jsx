import React from "react";
import { base44 } from "@/api/base44Client";
import { Clock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PendingApproval() {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center px-4 text-white">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 bg-[#bffa30]/10 border-2 border-[#bffa30]/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <Clock className="w-7 h-7 text-[#bffa30]" />
        </div>
        <p className="text-[10px] font-black tracking-[0.3em] text-[#bffa30] mb-3">APPLICATION STATUS</p>
        <h1 className="text-3xl font-black mb-3">Pending Review</h1>
        <p className="text-white/50 text-sm leading-relaxed mb-8">
          Your application is under review by our team. We typically respond within 2–3 business days. You'll receive an email once you've been approved.
        </p>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 mb-8 text-left">
          <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">While you wait</p>
          <ul className="space-y-2 text-sm text-white/60">
            <li>✓ Your account has been created successfully</li>
            <li>✓ Our team has received your application</li>
            <li className="text-white/30">○ Admin review in progress…</li>
            <li className="text-white/30">○ You'll get an email when approved</li>
          </ul>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a href="mailto:info@gainpower.org">
            <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 rounded-full">
              <Mail className="w-4 h-4 mr-2" /> Contact Us
            </Button>
          </a>
          <Button onClick={() => base44.auth.logout()} variant="ghost" className="text-white/40 hover:text-white rounded-full">
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}