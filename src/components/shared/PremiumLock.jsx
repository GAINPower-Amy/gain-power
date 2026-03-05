import React from "react";
import { Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";

/**
 * Wraps premium content with a blur + lock overlay.
 * Pass isOwner=true to show an "Upgrade" CTA instead of a generic lock.
 * Pass isPaid=true to render children normally (no lock).
 */
export default function PremiumLock({ isPaid, isOwner, orgId, children, label = "Premium Feature" }) {
  if (isPaid) return children;

  return (
    <div className="relative">
      {/* Blurred preview of children */}
      <div className="select-none pointer-events-none blur-sm opacity-60">
        {children}
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/70 backdrop-blur-[2px] rounded-xl z-10">
        <div className="text-center px-6 py-8 max-w-xs">
          <div className="w-12 h-12 rounded-full bg-black flex items-center justify-center mx-auto mb-4">
            <Lock className="w-5 h-5 text-white" />
          </div>
          <p className="font-bold text-sm mb-1">{label}</p>
          <p className="text-xs text-black/50 mb-4 leading-relaxed">
            {isOwner
              ? "Upgrade your membership plan to unlock this section on your profile."
              : "This organization has not yet unlocked this premium section."}
          </p>
          {isOwner && (
            <Link to={createPageUrl("Join")}>
              <Button className="bg-black text-white hover:bg-black/80 rounded-full text-xs font-bold uppercase tracking-wider gap-2">
                <Sparkles className="w-3.5 h-3.5" /> Upgrade Plan
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}