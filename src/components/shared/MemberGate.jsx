import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Lock } from "lucide-react";

/**
 * MemberGate — teaser interstitial for detail pages.
 *
 * Access model (see src/ANTI_SPAM_AND_PLATFORM_TRUST_PLAN.md, "Public access model"):
 * browse/index pages are the public shop window; detail pages require login.
 * Instead of redirecting logged-out visitors away (which strands shared links),
 * this renders an in-place "join to view" teaser with sign-in and join CTAs.
 *
 * Usage: wrap a route element — <MemberGate><JobDetail /></MemberGate>
 */
export default function MemberGate({ children, contentLabel = "this page" }) {
  const { isAuthenticated, isLoadingAuth } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  if (isAuthenticated) return children;

  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#12ccf7]/15 mb-6">
        <Lock className="w-6 h-6 text-black" />
      </div>
      <h1 className="text-2xl sm:text-3xl font-bold text-black mb-3">
        Members can view {contentLabel}
      </h1>
      <p className="text-black/60 mb-8 leading-relaxed">
        GAIN Power is a professional community for people who power progressive
        change. Join to see full details, connect with members and
        organizations, and put the whole network to work.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <Link
          to="/waitlist"
          className="px-6 py-3 bg-[#12ccf7] text-black text-sm font-bold uppercase tracking-wide rounded-full hover:bg-[#12ccf7]/90 transition-colors"
        >
          Join GAIN Power
        </Link>
        <Link
          to="/login"
          className="px-6 py-3 border-2 border-black text-black text-sm font-bold uppercase tracking-wide rounded-full hover:bg-black/5 transition-colors"
        >
          Sign In
        </Link>
      </div>
      <p className="text-xs text-black/40 mt-6">
        Already applied? Sign in to check your status.
      </p>
    </div>
  );
}
