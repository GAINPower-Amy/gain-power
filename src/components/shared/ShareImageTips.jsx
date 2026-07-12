import React from "react";
import { Lightbulb } from "lucide-react";

/**
 * Reusable guidance tips for social share / cover image uploads.
 * variant: "share" (social cards) | "cover" (hero/banner cover images)
 */
export default function ShareImageTips({ variant = "share", size = "1200×627px", className = "" }) {
  const isCover = variant === "cover";
  const tips = isCover
    ? [
        "Think of it like a book cover — it should feel like your organization, not explain it.",
        "Don't use words or text on the image; your name and description appear alongside it.",
        "Use a high-quality photo or illustration that reflects your mission and team.",
        "Avoid logos alone — people engage more with human faces and authentic imagery.",
        "Keep important elements centered; platforms crop edges differently."
      ]
    : [
        "Think of it like a book cover — it should feel like the role, not explain it.",
        "Don't use words or text on the image; the title and description appear alongside it.",
        "Use a high-quality photo or illustration that reflects your mission and team.",
        "Avoid logos alone — people engage more with human faces and authentic imagery.",
        "Keep important elements centered; platforms crop edges differently."
      ];

  return (
    <div className={`bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4 ${className}`}>
      <p className="text-xs font-bold text-amber-800 flex items-center gap-1.5 mb-2">
        <Lightbulb className="w-3.5 h-3.5" /> Tips for a great {isCover ? "cover" : "share"} image
      </p>
      <ul className="text-xs text-amber-700 space-y-1.5 ml-1">
        {tips.map((t, i) => <li key={i}>• {t}</li>)}
      </ul>
      <p className="text-[10px] text-amber-600/70 mt-2">Recommended size: {size}</p>
    </div>
  );
}