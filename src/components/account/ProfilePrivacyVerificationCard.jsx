import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import VerifiedBadge from "@/components/members/VerifiedBadge";

const MODES = [
  ["name", "Show my name and headline", "People whose profiles you open can see it was you."],
  ["limited", "Show only my role and organization", "For example \"Field Director at an advocacy group\" with no name or link."],
  ["private", "Browse privately", "You appear as \"Private viewer\". You also can't see who viewed your own profile."],
];

export default function ProfilePrivacyVerificationCard({ email }) {
  const [profile, setProfile] = useState(null);
  const [mode, setMode] = useState("limited");
  const [evidence, setEvidence] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!email) return;
    base44.entities.MemberProfile.filter({ user_email: email }).then((r) => {
      const p = r?.[0] || null;
      setProfile(p);
      if (p?.profile_view_privacy) setMode(p.profile_view_privacy);
    }).catch(() => {});
  }, [email]);

  if (!profile) return null;

  const savePrivacy = async (value) => {
    setMode(value);
    try {
      await base44.entities.MemberProfile.update(profile.id, { profile_view_privacy: value });
      toast.success("Privacy setting saved");
    } catch {
      toast.error("Couldn't save. Please try again.");
    }
  };

  const requestVerification = async () => {
    setBusy(true);
    try {
      await base44.functions.invoke("requestProfileVerification", { evidence });
      setProfile({ ...profile, verification_status: "requested" });
      setEvidence("");
      toast.success("Request sent. Our team will review it.");
    } catch (e) {
      toast.error(e?.response?.data?.error || "Couldn't send your request.");
    } finally {
      setBusy(false);
    }
  };

  const status = profile.is_verified ? "verified" : (profile.verification_status || "none");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile views and verification</CardTitle>
        <CardDescription>Choose how you appear when you look at other members' profiles, and ask GAIN to verify you.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <fieldset>
          <legend className="text-sm font-medium mb-2">When I view someone's profile</legend>
          <div className="space-y-2">
            {MODES.map(([value, title, text]) => (
              <label key={value} className="flex items-start gap-3 rounded-lg border p-3 cursor-pointer has-[:checked]:border-[#144fd9]">
                <input type="radio" name="profile_view_privacy" value={value} checked={mode === value} onChange={() => savePrivacy(value)} className="mt-1 accent-[#144fd9]" />
                <span><span className="block text-sm font-semibold">{title}</span><span className="block text-sm text-slate-500">{text}</span></span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="border-t pt-5">
          <p className="text-sm font-medium">Verified Professional badge</p>
          {status === "verified" && <p className="mt-2 text-sm flex items-center gap-2"><VerifiedBadge showLabel /> is shown on your profile.</p>}
          {status === "requested" && <p className="mt-2 text-sm text-slate-600">Your request is with our team. We'll update this once it's reviewed.</p>}
          {(status === "none" || status === "rejected") && (
            <div className="mt-2 space-y-2">
              {status === "rejected" && profile.verification_review_note && (
                <p className="text-sm text-amber-800 bg-amber-50 rounded p-2">Last review: {profile.verification_review_note}</p>
              )}
              <p className="text-sm text-slate-500">GAIN staff confirm your identity and current role before the badge appears. It is not an endorsement.</p>
              <Label htmlFor="verification-evidence">How can we confirm who you are and where you work?</Label>
              <Textarea id="verification-evidence" value={evidence} onChange={(e) => setEvidence(e.target.value)} maxLength={1500} placeholder="Your work email, LinkedIn profile, or someone at your organization we can contact." />
              <Button type="button" onClick={requestVerification} disabled={busy || evidence.trim().length < 10}>{busy ? "Sending…" : "Request verification"}</Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
