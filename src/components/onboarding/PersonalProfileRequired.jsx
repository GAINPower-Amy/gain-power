import React, { useState } from "react";
import { CheckCircle2, Circle, Building2, UserRound, ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";
import { Button } from "@/components/ui/button";

export default function PersonalProfileRequired({ children, purpose = "create or manage an organization" }) {
  const { user, gainAccount, isLoadingAuth, checkAppState } = useAuth();
  const [showWizard, setShowWizard] = useState(false);
  const profile = gainAccount?.profile || null;
  const profileReady = Boolean(profile?.onboarding_complete);

  if (isLoadingAuth || !user) {
    return <div className="flex items-center justify-center min-h-[50vh]"><div className="w-7 h-7 border-2 border-black/15 border-t-black rounded-full animate-spin" /></div>;
  }

  if (profileReady) return children;

  const handleComplete = async () => {
    await checkAppState();
    window.location.reload();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      {showWizard && (
        <OnboardingWizard
          user={user}
          memberProfile={profile}
          allowSkip={false}
          onComplete={handleComplete}
        />
      )}

      <div className="border-2 border-black rounded-3xl overflow-hidden shadow-[6px_6px_0_#000] bg-white">
        <div className="bg-black text-white px-6 sm:px-8 py-7">
          <div className="w-11 h-11 bg-[#12ccf7] text-black rounded-xl flex items-center justify-center mb-4">
            <UserRound className="w-6 h-6" />
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#12ccf7]">First things first</p>
          <h1 className="text-3xl font-black mt-1">Set up yourself before your organization</h1>
          <p className="text-white/65 text-sm mt-3 max-w-2xl leading-relaxed">
            GAIN organization pages are managed by people. Before you can {purpose}, we need to establish your personal GAIN profile so we know who is responsible for the page and can connect all of your organization roles to one identity.
          </p>
        </div>

        <div className="p-6 sm:p-8">
          <div className="space-y-4 mb-7">
            <div className="flex gap-3 items-start">
              <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
              <div><p className="font-bold text-sm">1. Create your GAIN account</p><p className="text-xs text-black/50 mt-0.5">You are signed in as {user.email}.</p></div>
            </div>
            <div className="flex gap-3 items-start">
              <Circle className="w-5 h-5 text-[#144fd9] mt-0.5 shrink-0" />
              <div><p className="font-bold text-sm">2. Set up your personal profile</p><p className="text-xs text-black/50 mt-0.5">Tell us who you are, your experience, skills, and what you are here to do. This is required before organization management.</p></div>
            </div>
            <div className="flex gap-3 items-start opacity-55">
              <Building2 className="w-5 h-5 mt-0.5 shrink-0" />
              <div><p className="font-bold text-sm">3. Create or claim your organization</p><p className="text-xs text-black/50 mt-0.5">After your personal profile is ready, you can create a new organization page or claim an existing GAIN listing.</p></div>
            </div>
          </div>

          <div className="bg-[#bffa30]/15 border border-[#bffa30]/60 rounded-2xl p-4 flex gap-3 mb-6">
            <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed text-black/65">
              Your personal identity and your organization are separate. One person can manage multiple organizations, and being an organization manager does not automatically mean you are publicly listed as staff.
            </p>
          </div>

          <Button onClick={() => setShowWizard(true)} className="bg-[#12ccf7] hover:bg-[#12ccf7]/90 text-black rounded-full font-bold px-6">
            Set Up My Personal Profile <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
}
