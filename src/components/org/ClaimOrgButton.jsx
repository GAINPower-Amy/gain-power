import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Shield, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";

function getDomain(url) {
  try {
    const u = new URL(url.startsWith("http") ? url : `https://${url}`);
    return u.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

export default function ClaimOrgButton({ org, user }) {
  const [loading, setLoading] = useState(false);

  if (!org || !user) return null;

  // Already verified
  if (org.is_verified) return null;

  // Claim already pending
  if (org.claim_status === "pending") {
    if (org.claimed_by_email === user.email) {
      return (
        <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-3 py-1.5">
          <Clock className="w-3.5 h-3.5" />
          Claim pending admin review
        </div>
      );
    }
    return null; // Someone else has a pending claim
  }

  if (org.claim_status === "approved") return null;

  // Check if user's email domain matches org website
  if (!org.website) return null;
  const orgDomain = getDomain(org.website);
  if (!orgDomain) return null;

  const userDomain = user.email.split("@")[1];
  if (!userDomain || userDomain !== orgDomain) return null;

  const handleClaim = async () => {
    setLoading(true);
    await base44.entities.Organization.update(org.id, {
      claim_status: "pending",
      claimed_by_email: user.email,
    });
    toast.success("Claim submitted! An admin will review and verify your organization.");
    setLoading(false);
  };

  return (
    <Button
      variant="outline"
      size="sm"
      className="rounded-full border-[#12ccf7] text-[#12ccf7] hover:bg-[#12ccf7]/10"
      onClick={handleClaim}
      disabled={loading}
    >
      <Shield className="w-4 h-4 mr-1.5" />
      Claim & Verify This Organization
    </Button>
  );
}