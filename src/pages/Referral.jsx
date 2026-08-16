import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Check, Users, Star, Zap, Trophy, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import moment from "moment";

const BOOST_REWARDS = [
  { points: 10, boost_credits: 10, label: "10 Boost Credits" },
  { points: 25, boost_credits: 30, label: "30 Boost Credits" },
  { points: 50, boost_credits: 75, label: "75 Boost Credits" }
];

function generateReferralCode(name) {
  const prefix = name ? name.replace(/[^A-Z]/gi, "").toUpperCase().slice(0, 4) : "GAIN";
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${randomDigits}`;
}

export default function Referral() {
  const qc = useQueryClient();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [redeeming, setRedeeming] = useState(false);

  const loadProfile = async (me) => {
    const mine = await base44.functions.invoke('getMyMemberProfile', {});
    const profiles = (mine?.data || mine)?.profile ? [(mine?.data || mine).profile] : [];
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

  const referralCode = profile?.referral_code || generateReferralCode(profile?.full_name || user?.full_name);
  const referralLink = `${window.location.origin}/Apply?ref=${referralCode}`;
  const points = profile?.referral_points || 0;

  useEffect(() => {
    if (profile && !profile.referral_code) {
      base44.entities.MemberProfile.update(profile.id, { referral_code: referralCode });
    }
  }, [profile]);

  const { data: referrals = [] } = useQuery({
    queryKey: ["my-referrals", user?.email],
    queryFn: () => base44.entities.Referral.filter({ referrer_email: user.email }),
    enabled: !!user?.email,
  });

  const { data: redemptions = [] } = useQuery({
    queryKey: ["my-redemptions", user?.email],
    queryFn: () => base44.entities.ReferralRedemption.filter({ referrer_email: user.email }),
    enabled: !!user?.email,
  });

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Link copied!");
  };

  const handleRedeem = async (option) => {
    if (points < option.points) return;
    setRedeeming(true);
    
    try {
      // Update profile
      await base44.entities.MemberProfile.update(profile.id, {
        referral_points: points - option.points,
        boost_credits: (profile.boost_credits || 0) + option.boost_credits
      });

      // Record redemption
      await base44.entities.ReferralRedemption.create({
        referrer_email: user.email,
        points_spent: option.points,
        discount_code: `BOOST-${option.boost_credits}`,
        discount_value: `${option.boost_credits} Boost Credits`,
        status: "used",
        notes: "Redeemed for boost credits"
      });

      // Record credit transaction
      await base44.entities.CreditTransaction.create({
        user_email: user.email,
        amount: option.boost_credits,
        transaction_type: "adjustment",
        description: `Redeemed ${option.points} referral points`
      });
      
      qc.invalidateQueries({ queryKey: ["my-redemptions"] });
      qc.invalidateQueries({ queryKey: ["my-referrals"] });
      await loadProfile(user);
      toast.success(`Successfully redeemed ${option.boost_credits} Boost Credits!`);
    } catch (e) {
      toast.error("Failed to redeem points");
    } finally {
      setRedeeming(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="w-8 h-8 border-4 border-slate-200 border-t-amber-500 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-8 h-8 text-amber-500" />
            Referral Hub
          </h1>
          <p className="text-slate-500 mt-1">Invite friends, earn points, and redeem them for Boost Credits.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/MyCredits">
            <Button variant="outline" className="rounded-full shadow-sm">
              <Zap className="w-4 h-4 mr-2 text-amber-500 fill-amber-500" /> My Credits
            </Button>
          </Link>
          <Link to="/ReferralLeaderboard">
            <Button className="bg-slate-900 text-white hover:bg-slate-800 rounded-full shadow-sm">
              <Trophy className="w-4 h-4 mr-2 text-amber-400" /> Leaderboard
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-10">
        <div className="md:col-span-1 bg-amber-50 border border-amber-200 rounded-3xl p-8 flex flex-col justify-center items-center text-center shadow-sm">
          <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mb-4 border border-amber-300">
            <Star className="w-8 h-8 text-amber-500 fill-amber-500" />
          </div>
          <p className="text-sm font-bold text-amber-800 uppercase tracking-widest mb-1">Available Points</p>
          <p className="text-6xl font-black text-amber-600 tracking-tight">{points}</p>
          <p className="text-sm text-amber-700/80 mt-2">1 approved referral = 10 pts</p>
        </div>

        <div className="md:col-span-2 bg-white border border-slate-200 rounded-3xl p-8 shadow-sm flex flex-col justify-center">
          <h2 className="text-xl font-bold mb-2">Your Unique Invite Link</h2>
          <p className="text-sm text-slate-500 mb-6">
            Share this link with your network. When they sign up and their profile is approved, you'll instantly receive 10 points.
          </p>
          
          <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-2xl border border-slate-200">
            <div className="flex-1 bg-white border border-slate-100 rounded-xl px-4 py-3 font-mono text-sm text-slate-700 truncate shadow-inner">
              {referralLink}
            </div>
            <Button 
              onClick={copyLink} 
              className={`rounded-xl px-6 h-12 transition-all ${copied ? "bg-green-500 hover:bg-green-600 text-white" : "bg-slate-900 text-white hover:bg-slate-800"}`}
            >
              {copied ? <><Check className="w-4 h-4 mr-2" /> Copied!</> : <><Copy className="w-4 h-4 mr-2" /> Copy Link</>}
            </Button>
          </div>
          <p className="text-xs text-slate-400 mt-4 text-center">
            Your unique code is <span className="font-mono font-bold text-slate-600">{referralCode}</span>
          </p>
        </div>
      </div>

      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <Zap className="w-6 h-6 text-amber-500 fill-amber-500" /> Redeem Points for Boost Credits
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {BOOST_REWARDS.map((opt) => (
            <div key={opt.points} className={`bg-white rounded-3xl p-6 border ${points >= opt.points ? 'border-amber-400 shadow-md ring-2 ring-amber-400/20' : 'border-slate-200 opacity-80'} flex flex-col text-center transition-all`}>
              <div className="w-12 h-12 mx-auto bg-amber-100 rounded-full flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-amber-500 fill-amber-500" />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-1">{opt.label}</h3>
              <p className="text-sm font-medium text-amber-600 mb-6 bg-amber-50 mx-auto px-3 py-1 rounded-full border border-amber-200">
                Costs {opt.points} points
              </p>
              
              <Button
                onClick={() => handleRedeem(opt)}
                disabled={points < opt.points || redeeming}
                className={`w-full mt-auto h-12 rounded-xl text-sm font-bold ${points >= opt.points ? "bg-amber-400 hover:bg-amber-500 text-amber-950" : "bg-slate-100 text-slate-400"}`}
              >
                {points >= opt.points ? "Redeem Now" : `Need ${opt.points - points} more points`}
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-slate-400" /> Referral History
          </h3>
          {referrals.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              No referrals yet. Share your link to get started!
            </div>
          ) : (
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
              {referrals.map(r => (
                <div key={r.id} className="flex items-center justify-between border border-slate-100 bg-slate-50 rounded-2xl px-4 py-3">
                  <div className="truncate pr-4">
                    <p className="text-sm font-bold text-slate-900 truncate">{r.referred_name || r.referred_email}</p>
                    <p className="text-xs text-slate-500 truncate">{r.referred_email}</p>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full shrink-0 ${r.status === "approved" ? "bg-green-100 text-green-700 border border-green-200" : "bg-slate-200 text-slate-500 border border-slate-300"}`}>
                    {r.status === "approved" ? `+${r.points_awarded || 10} pts` : "Pending"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <History className="w-5 h-5 text-slate-400" /> Redemption History
          </h3>
          {redemptions.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              You haven't redeemed any points yet.
            </div>
          ) : (
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
              {redemptions.map(r => (
                <div key={r.id} className="flex items-center justify-between border border-slate-100 bg-slate-50 rounded-2xl px-4 py-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{r.discount_value}</p>
                    <p className="text-xs text-slate-500">{moment(r.created_date).format('MMM D, YYYY')}</p>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full shrink-0 bg-slate-200 text-slate-500 border border-slate-300">
                    -{r.points_spent} pts
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}