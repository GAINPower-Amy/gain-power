import React, { useState } from "react";

import { base44 } from "@/api/base44Client";
import { User, Building2, Heart, ArrowRight, Check, Tag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const INDIVIDUAL_FEATURES = [
  "Member-only resources & content",
  "Early access to events",
  "Career development tools",
  "Community networking",
  "Newsletter & updates",
];

const ORG_PLANS = [
  {
    name: "Free",
    price: "$0/mo",
    seats: "1 admin",
    features: [
      "Basic directory listing",
      "Public profile (limited fields)",
      "Publish posts & events",
      "Community access"
    ]
  },
  {
    name: "Small",
    price: "$99/mo",
    seats: "Up to 3 admins",
    features: [
      "Everything in Free",
      "Full public profile",
      "Team page (up to 5 members)",
      "2 job posts/month",
      "1 Award nomination credit",
      "Receive RFP requests (Vendors)",
      "Donation button (Causes)"
    ]
  },
  {
    name: "Medium",
    price: "$249/mo",
    seats: "Up to 10 admins",
    features: [
      "Everything in Small",
      "Featured directory placement",
      "5 job posts/month",
      "2 Award nomination credits",
      "50% off Award nominations",
      "Direct lead messaging",
      "Case studies & portfolio",
      "Client testimonials"
    ],
    highlight: true
  },
  {
    name: "Large",
    price: "$499/mo",
    seats: "Up to 25 admins",
    features: [
      "Everything in Medium",
      "Premium featured placement",
      "Team page (unlimited members)",
      "12 job posts/month",
      "5 Award nomination credits",
      "1 VCF booth credit",
      "50% off Award nominations",
      "GAIN Spider access",
      "Dedicated account manager",
      "Priority phone support"
    ]
  },
];

export default function Join() {
  const [promoCode, setPromoCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [checkingCode, setCheckingCode] = useState(false);

  const applyPromoCode = async () => {
    if (!promoCode.trim()) return;
    
    setCheckingCode(true);
    try {
      const response = await base44.functions.invoke('validateCoupon', { code: promoCode });
      const result = response.data || response;

      if (!result.valid) {
        toast.error(result.reason || "Invalid promo code");
        setCheckingCode(false);
        return;
      }

      const coupon = result.coupon;
      setAppliedCoupon(coupon);
      toast.success(`Promo code applied: ${coupon.description || coupon.code}`);
    } catch (error) {
      toast.error("Error validating promo code");
    }
    setCheckingCode(false);
  };

  const removePromoCode = () => {
    setAppliedCoupon(null);
    setPromoCode("");
  };

  const handleJoin = () => {
    if (appliedCoupon) {
      localStorage.setItem("gainpower_beta_coupon", appliedCoupon.code);
    }
    base44.auth.redirectToLogin();
  };

  const calculatePrice = (originalPrice, membershipType) => {
    if (!appliedCoupon) return originalPrice;
    
    // Check if coupon applies to this membership type
    if (appliedCoupon.applies_to !== "all" && appliedCoupon.applies_to !== membershipType) {
      return originalPrice;
    }

    if (appliedCoupon.discount_type === "free") {
      return 0;
    } else if (appliedCoupon.discount_type === "percentage") {
      return originalPrice * (1 - appliedCoupon.discount_value / 100);
    } else if (appliedCoupon.discount_type === "fixed_amount") {
      return Math.max(0, originalPrice - appliedCoupon.discount_value);
    }
    return originalPrice;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-16">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          GAIN Power
          <span className="block text-black/60 text-xl md:text-2xl font-semibold mt-1">The platform for Professionals Powering Democracy</span>
        </h1>
        <p className="text-black/60 mt-4 max-w-2xl text-lg leading-relaxed">
          GAIN Power brings together the people powering elections, advocacy, government, and media. As our country's people and institutions come under attack, our members lead the fight — in the resistance, in the courts, on campaigns, in the media, and across government.
        </p>
        <div className="mt-6 mb-2 max-w-2xl bg-[#12ccf7]/5 border-l-4 border-[#12ccf7] rounded-r-2xl px-6 py-5">
          <p className="text-black/80 text-lg leading-relaxed font-medium">
            We help them do more of the important work they're already doing — network with allies, market and amplify their impact, find work that matters, and grow their skills. We don't just host a community; we partner with our members to lift up their work and expand their reach.
          </p>
        </div>
        <p className="text-black/60 mt-4 max-w-2xl text-lg leading-relaxed">
          United by shared values, our mission is to demystify, diversify, and democratize democracy — opening doors for more people to build careers that strengthen it.
        </p>
      </div>

      {/* Promo Code */}
      <div className="border border-black/8 rounded-2xl p-6 mb-8">
        <div className="flex items-center gap-3">
          <Tag className="w-5 h-5 text-black/40" />
          <p className="font-semibold text-sm">Have a promo code?</p>
        </div>
        {appliedCoupon ? (
          <div className="mt-4 flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
            <Check className="w-5 h-5 text-green-600" />
            <div className="flex-1">
              <p className="font-semibold text-sm text-green-900">{appliedCoupon.code} applied</p>
              <p className="text-xs text-green-700">{appliedCoupon.description}</p>
            </div>
            <button onClick={removePromoCode} className="p-1 hover:bg-green-100 rounded-full transition-colors">
              <X className="w-4 h-4 text-green-600" />
            </button>
          </div>
        ) : (
          <div className="mt-4 flex gap-2">
            <Input
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && applyPromoCode()}
              placeholder="Enter promo code"
              className="flex-1 uppercase"
            />
            <Button
              onClick={applyPromoCode}
              disabled={checkingCode || !promoCode.trim()}
              variant="outline"
            >
              {checkingCode ? "Checking..." : "Apply"}
            </Button>
          </div>
        )}
      </div>

      {/* Individual Membership */}
      <div className="border border-black/8 rounded-2xl p-8 md:p-10 mb-8">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-[#12ccf7]/10 flex items-center justify-center shrink-0">
            <User className="w-6 h-6 text-[#12ccf7]" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Individual Membership</h2>
            <p className="text-sm text-black/50 mt-1">For professionals working to strengthen democracy, defend elections, and advance civic participation</p>
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <ul className="space-y-3">
              {INDIVIDUAL_FEATURES.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-[#00bf63] shrink-0" /> {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-4">
            <div className="border border-black/8 rounded-xl p-5 flex justify-between items-center">
              <div>
                <p className="font-semibold">Monthly</p>
                {appliedCoupon && (appliedCoupon.applies_to === "all" || appliedCoupon.applies_to === "individual_monthly") ? (
                  <div>
                    <p className="text-lg font-bold text-black/40 line-through">$10</p>
                    <p className="text-2xl font-bold text-[#00bf63]">
                      ${calculatePrice(10, "individual_monthly").toFixed(2)}
                      <span className="text-sm font-normal text-black/40">/month</span>
                    </p>
                  </div>
                ) : (
                  <p className="text-2xl font-bold mt-1">$10<span className="text-sm font-normal text-black/40">/month</span></p>
                )}
              </div>
              <Button className="bg-black text-white hover:bg-black/80 rounded-full" onClick={handleJoin}>
                Join <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
            <div className="border border-black/8 rounded-xl p-5 flex justify-between items-center">
              <div>
                <p className="font-semibold">Annual <span className="text-xs text-[#00bf63] ml-1">Save 17%</span></p>
                {appliedCoupon && (appliedCoupon.applies_to === "all" || appliedCoupon.applies_to === "individual_annual") ? (
                  <div>
                    <p className="text-lg font-bold text-black/40 line-through">$99</p>
                    <p className="text-2xl font-bold text-[#00bf63]">
                      ${calculatePrice(99, "individual_annual").toFixed(2)}
                      <span className="text-sm font-normal text-black/40">/year</span>
                    </p>
                  </div>
                ) : (
                  <p className="text-2xl font-bold mt-1">$99<span className="text-sm font-normal text-black/40">/year</span></p>
                )}
              </div>
              <Button className="bg-black text-white hover:bg-black/80 rounded-full" onClick={handleJoin}>
                Join <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Organization Membership */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-[#bffa30]/20 flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6 text-black" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Organization Membership</h2>
            <p className="text-sm text-black/50 mt-1">List your pro-democracy organization and connect with the community fighting for free and fair elections</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {ORG_PLANS.map((plan) => (
            <div key={plan.name} className={`border rounded-2xl p-6 ${plan.highlight ? "border-black shadow-lg" : "border-black/8"}`}>
              {plan.highlight && (
                <span className="text-[10px] font-semibold bg-[#bffa30] px-2 py-0.5 rounded-full uppercase tracking-wider">Most Popular</span>
              )}
              <h3 className="text-lg font-bold mt-2">{plan.name}</h3>
              <p className="text-2xl font-bold mt-2">{plan.price}</p>
              <p className="text-xs text-black/40 mt-1">{plan.seats}</p>
              <ul className="space-y-2 mt-5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-[#00bf63] shrink-0 mt-0.5" /> {f}
                  </li>
                ))}
              </ul>
              <Button className={`w-full mt-6 rounded-full ${plan.highlight ? "bg-black text-white hover:bg-black/80" : "bg-white text-black border border-black/20 hover:bg-black/5"}`} onClick={handleJoin}>
                Get Started
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Donate */}
      <div className="bg-black rounded-2xl p-8 md:p-10 text-white text-center">
        <Heart className="w-8 h-8 mx-auto text-[#eb00b0]" />
        <h2 className="text-xl font-bold mt-4">Support Our Mission</h2>
        <p className="text-white/50 text-sm mt-2 max-w-md mx-auto">
          GAIN Power is not a nonprofit, but you can still support our work. Your donation helps us strengthen democratic infrastructure and connect the pro-democracy movement.
        </p>
        <Button asChild className="bg-white text-black hover:bg-white/90 rounded-full px-8 mt-6">
          <a href="https://secure.actblue.com/donate/politicalpower" target="_blank" rel="noopener noreferrer">Donate</a>
        </Button>
      </div>
    </div>
  );
}