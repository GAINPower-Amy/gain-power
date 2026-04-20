import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import ReferralWidget from "@/components/dashboard/ReferralWidget";
import { Share2, Trophy } from "lucide-react";
import { Link } from "react-router-dom";

export default function Referral() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = async (me) => {
    const profiles = await base44.entities.MemberProfile.filter({ user_email: me.email });
    setProfile(profiles[0] || null);
  };

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin(window.location.href);
      const me = await base44.auth.me();
      setUser(me);
      await loadProfile(me);
      setLoading(false);
    })();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center">
          <Share2 className="w-5 h-5 text-[#bffa30]" />
        </div>
        <div>
          <h1 className="text-2xl font-black">Refer & Earn</h1>
          <p className="text-sm text-black/50">Share GAIN Power — earn points, unlock discounts</p>
        </div>
        <div className="ml-auto">
          <Link to="/ReferralLeaderboard" className="text-xs font-bold uppercase tracking-wider text-[#bffa30] hover:text-[#bffa30]/80 flex items-center gap-1 bg-black px-4 py-2 rounded-full">
            <Trophy className="w-4 h-4" /> Top Recruiters
          </Link>
        </div>
      </div>

      <ReferralWidget
        user={user}
        profile={profile}
        onProfileUpdate={() => loadProfile(user)}
      />
    </div>
  );
}