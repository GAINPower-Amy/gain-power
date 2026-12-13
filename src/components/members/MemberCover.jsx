import React from "react";
import { cn } from "@/lib/utils";

/**
 * Member profile header image. Shows the member's own cover when they have one.
 * With no cover it renders a plain GAIN Power plate — never a stock or
 * AI-generated photo standing in for the member.
 */
export default function MemberCover({ src, alt = "", className }) {
  if (src) {
    return <img src={src} alt={alt} className={cn("w-full h-full object-cover", className)} />;
  }
  return (
    <div
      aria-hidden="true"
      className={cn("w-full h-full bg-black bg-gradient-to-tr from-black via-black to-[#12ccf7]/30", className)}
    />
  );
}