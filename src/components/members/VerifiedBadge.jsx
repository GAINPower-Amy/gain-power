import React from "react";
import { BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";

// Shown only when an admin has approved the member's verification request.
// It means GAIN Power confirmed identity and current role; it is not an endorsement.
export default function VerifiedBadge({ className, showLabel = false }) {
  const tip = "Verified Professional: GAIN Power confirmed this member's identity and current role.";
  return (
    <span
      className={cn("inline-flex items-center gap-1 text-[#144fd9]", className)}
      title={tip}
    >
      <BadgeCheck className="h-5 w-5" aria-hidden="true" />
      {showLabel ? (
        <span className="text-sm font-semibold">Verified Professional</span>
      ) : (
        <span className="sr-only">{tip}</span>
      )}
    </span>
  );
}
