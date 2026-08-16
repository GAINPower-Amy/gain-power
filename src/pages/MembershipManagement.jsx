import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { CheckCircle, Crown, Zap, ArrowRight, Calendar, Receipt, AlertCircle } from "lucide-react";
import { format } from "date-fns";

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: 0,
    period: null,
    description: "Basic access to the GAIN community",
    features: [
      "Public member profile & resume",
      "Browse jobs & organizations",
      "Save & bookmark listings",
      "Weekly newsletter",
    ],
    cta: "Current Free Plan",
    color: "border-black/10",
    badge: null,
  },
  {
    id: "individual_monthly",
    name: "Premium",
    price: 89.99,
    period: "year",
    description: "Full networking & career access",
    features: [
      "Everything in Free",
      "Direct messaging & connections",
      "AI Career Matchmaker",
      "RSVP to Virtual Events & Trainings",
      "Earn & give skill endorsements",
    ],
    cta: "Upgrade to Premium",
    color: "border-blue-500",
    badge: "Most Popular",
  },
  {
    id: "individual_annual",
    name: "Professional",
    price: 249.99,
    period: "year",
    description: "Maximum visibility and VIP benefits",
    features: [
      "Everything in Premium",
      "Priority recruiter search placement",
      "Free VIP access to in-person events",
      "Verified Professional Badge",
      "View who viewed your profile",
    ],
    cta: "Upgrade to Professional",
    color: "border-black",
    badge: "Best Value",
  },
];

const PLAN_LABELS = {
  free: "Free",
  individual_monthly: "Premium",
  individual_annual: "Professional",
};

export default function MembershipManagement() {
  const [user, setUser] = useState(null);
  const [confirmPlan, setConfirmPlan] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: myProfileData } = useQuery({
    queryKey: ["myProfile", user?.id],
    queryFn: async () => {
      const r = await base44.functions.invoke('getMyMemberProfile', {});
      return r?.data || r;
    },
    enabled: !!user,
  });
  const profile = myProfileData?.profile;

  const { data: billingHistory = [] } = useQuery({
    queryKey: ["billingHistory", user?.email],
    queryFn: () => base44.entities.MembershipRecord.filter({ user_email: user.email }, "-created_date", 20),
    enabled: !!user,
  });

  const changePlanMutation = useMutation({
    mutationFn: async (planId) => {
      const now = new Date();
      const expiresAt = planId === "individual_annual"
        ? new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()).toISOString()
        : planId === "individual_monthly"
        ? new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()).toISOString()
        : null;

      const plan = PLANS.find(p => p.id === planId);
      await base44.entities.MembershipRecord.create({
        user_email: user.email,
        plan: planId,
        status: "active",
        amount_paid: plan.price,
        billing_period_start: now.toISOString(),
        billing_period_end: expiresAt,
        notes: `Plan changed to ${PLAN_LABELS[planId]}`,
      });

      if (profile) {
        await base44.entities.MemberProfile.update(profile.id, {
          membership_plan: planId,
          membership_expires_at: expiresAt,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["myProfile", user?.email]);
      queryClient.invalidateQueries(["billingHistory", user?.email]);
      setConfirmPlan(null);
    },
  });

  const currentPlan = profile?.membership_plan || "free";
  const expiresAt = profile?.membership_expires_at;

  if (!user) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">Membership</h1>
        <p className="text-black/50">Manage your plan and view billing history.</p>
      </div>

      {/* Current Plan Banner */}
      <div className="bg-black text-white rounded-2xl p-6 mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Crown className="w-6 h-6 text-yellow-400" />
          <div>
            <p className="text-white/60 text-sm">Current Plan</p>
            <p className="text-xl font-bold">{PLAN_LABELS[currentPlan]}</p>
            {expiresAt && currentPlan !== "free" && (
              <p className="text-white/50 text-sm flex items-center gap-1 mt-0.5">
                <Calendar className="w-3 h-3" />
                Renews {format(new Date(expiresAt), "MMMM d, yyyy")}
              </p>
            )}
          </div>
        </div>
        {currentPlan !== "free" && (
          <button
            onClick={() => setConfirmPlan("free")}
            className="text-sm text-white/40 hover:text-white/70 transition-colors underline underline-offset-2"
          >
            Cancel membership
          </button>
        )}
      </div>

      {/* Plan Cards */}
      <div className="grid sm:grid-cols-3 gap-4 mb-12">
        {PLANS.map((plan) => {
          const isCurrent = plan.id === currentPlan;
          const isDowngrade = PLANS.findIndex(p => p.id === plan.id) < PLANS.findIndex(p => p.id === currentPlan);
          return (
            <div
              key={plan.id}
              className={`relative rounded-2xl border-2 p-6 flex flex-col ${plan.color} ${isCurrent ? "bg-black/[0.02]" : "bg-white"}`}
            >
              {plan.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-black text-white text-xs font-semibold px-3 py-1 rounded-full">
                  {plan.badge}
                </span>
              )}
              <div className="mb-4">
                <h3 className="font-bold text-lg">{plan.name}</h3>
                <div className="flex items-baseline gap-1 my-1">
                  <span className="text-3xl font-bold">${plan.price}</span>
                  {plan.period && <span className="text-black/40 text-sm">/{plan.period}</span>}
                </div>
                <p className="text-black/50 text-sm">{plan.description}</p>
              </div>
              <ul className="space-y-2 flex-1 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
              {isCurrent ? (
                <div className="flex items-center justify-center gap-2 py-2 text-sm font-medium text-black/40">
                  <CheckCircle className="w-4 h-4" /> Current Plan
                </div>
              ) : (
                <Button
                  variant={isDowngrade ? "outline" : "default"}
                  className="w-full"
                  onClick={() => setConfirmPlan(plan.id)}
                >
                  {isDowngrade ? "Downgrade" : plan.id === "free" ? "Cancel" : "Upgrade"}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          );
        })}
      </div>

      {/* Confirm Dialog */}
      {confirmPlan && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-6 h-6 text-amber-500" />
              <h3 className="text-lg font-bold">Confirm Plan Change</h3>
            </div>
            <p className="text-black/60 mb-2">
              You're switching to <strong>{PLAN_LABELS[confirmPlan]}</strong>.
            </p>
            {confirmPlan === "free" ? (
              <p className="text-sm text-black/50 mb-6">Your current benefits will remain active until the end of your billing period.</p>
            ) : (
              <p className="text-sm text-black/50 mb-6">
                This will record your plan change. To process payment, please complete checkout via the{" "}
                <Link to="/Join" className="underline text-black">Join page</Link>.
              </p>
            )}
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setConfirmPlan(null)}>
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={() => changePlanMutation.mutate(confirmPlan)}
                disabled={changePlanMutation.isPending}
              >
                {changePlanMutation.isPending ? "Updating..." : "Confirm"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Billing History */}
      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Receipt className="w-5 h-5" />
          Billing History
        </h2>
        {billingHistory.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-black/10 rounded-2xl text-black/40">
            No billing records yet.
          </div>
        ) : (
          <div className="divide-y divide-black/5 border border-black/10 rounded-2xl overflow-hidden">
            {billingHistory.map((record) => (
              <div key={record.id} className="flex items-center justify-between px-5 py-4 bg-white hover:bg-black/[0.01] transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-9 h-9 rounded-full bg-black/5 flex items-center justify-center">
                    <Zap className="w-4 h-4 text-black/40" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{PLAN_LABELS[record.plan] || record.plan}</p>
                    <p className="text-xs text-black/40">
                      {record.created_date ? format(new Date(record.created_date), "MMM d, yyyy") : "—"}
                      {record.billing_period_end && (
                        <> · expires {format(new Date(record.billing_period_end), "MMM d, yyyy")}</>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={record.status === "active" ? "default" : "secondary"} className="capitalize text-xs">
                    {record.status}
                  </Badge>
                  <span className="font-semibold text-sm w-16 text-right">
                    {record.amount_paid > 0 ? `$${record.amount_paid}` : "Free"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}