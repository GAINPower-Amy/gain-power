import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Check, Gift, Users, Star, ArrowRight, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const REWARD_OPTIONS = [
  { points: 10, discount_value: "20% off", discount_type: "percentage", amount: 20, label: "20% off coupon" },
  { points: 20, discount_value: "1 month free", discount_type: "free", amount: 100, label: "1 month free coupon" },
  { points: 50, discount_value: "1 year free", discount_type: "free", amount: 100, label: "1 year free coupon" }
];

function generateReferralCode(name) {
  const prefix = name ? name.replace(/[^A-Z]/gi, "").toUpperCase().slice(0, 4) : "GAIN";
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${randomDigits}`;
}

export default function ReferralWidget({ user, profile, onProfileUpdate }) {
  const qc = useQueryClient();
  const [copied, setCopied] = useState(false);
  const [redeeming, setRedeeming] = useState(false);

  // Ensure profile has a referral code
  const referralCode = profile?.referral_code || generateReferralCode(profile?.full_name || user?.full_name);
  const referralLink = `${window.location.origin}/Apply?ref=${referralCode}`;
  const points = profile?.referral_points || 0;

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

  // Ensure referral code is saved on profile
  React.useEffect(() => {
    if (profile && !profile.referral_code) {
      base44.entities.MemberProfile.update(profile.id, { referral_code: referralCode });
    }
  }, [profile]);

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
      const code = "REF-" + Math.random().toString(36).slice(2, 6).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
      
      // Create the actual coupon
      await base44.entities.Coupon.create({
        code,
        discount_type: option.discount_type,
        discount_value: option.amount,
        applies_to: "all",
        max_uses: 1,
        current_uses: 0,
        status: "active",
        description: `Referral reward — ${option.discount_value}`
      });

      await base44.entities.ReferralRedemption.create({
        referrer_email: user.email,
        points_spent: option.points,
        discount_code: code,
        discount_value: option.discount_value,
        status: "active",
        notes: "Redeemed from dashboard"
      });
      
      await base44.entities.MemberProfile.update(profile.id, {
        referral_points: points - option.points,
      });
      
      qc.invalidateQueries(["my-redemptions", user.email]);
      if (onProfileUpdate) onProfileUpdate();
      toast.success(`Reward redeemed! Your code: ${code}`);
    } catch (e) {
      toast.error("Failed to redeem points");
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Points banner */}
      <div className="rounded-2xl bg-black text-white p-6 flex flex-col items-start gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#bffa30]/10 flex items-center justify-center">
            <Star className="w-6 h-6 text-[#bffa30]" />
          </div>
          <div>
            <p className="text-3xl font-black text-[#bffa30]">{points} <span className="text-lg font-normal text-white/50">pts</span></p>
            <p className="text-white/50 text-xs">Redeem points for discounts and free memberships</p>
          </div>
        </div>
        
        <div className="w-full border-t border-white/10 pt-4 flex flex-col gap-3">
          <p className="text-sm font-semibold">Redeem Rewards</p>
          <div className="grid sm:grid-cols-3 gap-3">
            {REWARD_OPTIONS.map((opt) => (
              <div key={opt.points} className="bg-white/5 rounded-xl p-3 flex flex-col justify-between gap-3">
                <div>
                  <p className="font-bold text-sm text-[#bffa30]">{opt.points} pts</p>
                  <p className="text-sm">{opt.label}</p>
                </div>
                <Button
                  onClick={() => handleRedeem(opt)}
                  disabled={points < opt.points || redeeming}
                  size="sm"
                  className={`w-full rounded-lg text-xs font-bold ${points >= opt.points ? "bg-[#bffa30] text-black hover:bg-[#bffa30]/90" : "bg-white/10 text-white/30 cursor-not-allowed"}`}
                >
                  Redeem
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Referral link */}
      <div className="border border-black/10 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-1">
          <Users className="w-4 h-4 text-black/50" />
          <h3 className="font-semibold text-sm">Your Referral Link</h3>
        </div>
        <p className="text-xs text-black/40 mb-3">Share this link. When someone joins GAIN through it and gets approved, you earn <strong>10 points</strong>.</p>
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-black/[0.03] border border-black/10 rounded-lg px-3 py-2 font-mono text-xs text-black/60 truncate">
            {referralLink}
          </div>
          <Button onClick={copyLink} variant="outline" size="sm" className="rounded-lg shrink-0 border-black/15">
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          </Button>
        </div>
        <p className="text-[10px] text-black/30 mt-2">Referral code: <span className="font-mono font-bold">{referralCode}</span></p>
      </div>

      {/* How it works */}
      <div className="grid grid-cols-3 gap-3 text-center">
        {[
          { step: "1", label: "Share your link", sub: "Send it to colleagues & friends" },
          { step: "2", label: "They apply & get approved", sub: "We review every application" },
          { step: "3", label: "You earn 10 points", sub: "Stack 100 to unlock discounts" },
        ].map(({ step, label, sub }) => (
          <div key={step} className="border border-black/8 rounded-xl p-4">
            <div className="w-7 h-7 rounded-full bg-black text-white text-xs font-black flex items-center justify-center mx-auto mb-2">{step}</div>
            <p className="text-xs font-semibold mb-0.5">{label}</p>
            <p className="text-[10px] text-black/40">{sub}</p>
          </div>
        ))}
      </div>

      {/* Referral history */}
      {referrals.length > 0 && (
        <div>
          <h3 className="font-semibold text-sm mb-3">Your Referrals ({referrals.length})</h3>
          <div className="space-y-2">
            {referrals.map(r => (
              <div key={r.id} className="flex items-center justify-between border border-black/8 rounded-xl px-4 py-3">
                <div>
                  <p className="text-sm font-medium">{r.referred_name || r.referred_email}</p>
                  <p className="text-xs text-black/40">{r.referred_email}</p>
                </div>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${r.status === "approved" ? "bg-green-50 text-green-600" : "bg-black/5 text-black/40"}`}>
                  {r.status === "approved" ? `+${r.points_awarded} pts` : "Pending"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Redemption history */}
      {redemptions.length > 0 && (
        <div>
          <h3 className="font-semibold text-sm mb-3 flex items-center gap-2"><Ticket className="w-4 h-4" /> Your Discount Codes</h3>
          <div className="space-y-2">
            {redemptions.map(r => (
              <div key={r.id} className="flex items-center justify-between border border-black/8 rounded-xl px-4 py-3">
                <div>
                  <p className="font-mono text-sm font-bold">{r.discount_code}</p>
                  <p className="text-xs text-black/40">{r.discount_value} · {r.points_spent} pts spent</p>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${r.status === "active" ? "bg-[#bffa30]/20 text-black" : "bg-black/5 text-black/30"}`}>
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}