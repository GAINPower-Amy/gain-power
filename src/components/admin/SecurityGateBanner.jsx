import React from "react";
import { Link } from "react-router-dom";
import { ShieldAlert, ShieldCheck, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

/**
 * Always-on banner shown at the top of the admin dashboard.
 * Red when no current security signoff exists (or it's stale > 24h),
 * green when the gate has been cleared.
 */
const STALE_MS = 24 * 60 * 60 * 1000;

export default function SecurityGateBanner() {
  const { data: signoffs = [] } = useQuery({
    queryKey: ["security-gate-latest"],
    queryFn: () => base44.entities.SecurityGateSignoff.list("-signed_off_at", 1),
  });

  const latest = signoffs[0];
  const hasValid = latest?.all_checks_passed &&
    latest.signed_off_at &&
    Date.now() - new Date(latest.signed_off_at).getTime() < STALE_MS;

  if (hasValid) {
    return (
      <Link
        to="/SecurityPublishGate"
        className="block mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm hover:bg-green-100/70 transition-colors"
      >
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-green-600 shrink-0" />
          <span className="font-semibold text-green-800">Security gate cleared</span>
          <span className="text-green-700">
            · last signed off {new Date(latest.signed_off_at).toLocaleString()} by {latest.signed_off_by_name || latest.signed_off_by_email}
          </span>
          <ChevronRight className="w-4 h-4 ml-auto text-green-600" />
        </div>
      </Link>
    );
  }

  return (
    <Link
      to="/SecurityPublishGate"
      className="block mb-6 rounded-xl border-2 border-red-300 bg-red-50 px-4 py-3 text-sm hover:bg-red-100/70 transition-colors"
    >
      <div className="flex items-center gap-2">
        <ShieldAlert className="w-5 h-5 text-red-600 shrink-0" />
        <span className="font-bold text-red-800">Security gate not cleared</span>
        <span className="text-red-700">
          — run the scan in the Security page and complete the pre-publish checklist before shipping any update.
        </span>
        <ChevronRight className="w-4 h-4 ml-auto text-red-600" />
      </div>
    </Link>
  );
}