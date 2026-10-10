import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { ShieldCheck, ArrowRight, CheckCircle2 } from "lucide-react";

const INPUT =
  "w-full bg-white border border-black/15 rounded-xl px-4 py-3 text-black text-sm focus:outline-none focus:border-[#12ccf7] placeholder:text-black/30 transition-colors";

export default function OnboardingGate() {
  const { user, gainAccount, checkAppState } = useAuth();
  const profile = gainAccount?.profile || null;

  const [form, setForm] = useState({
    phone_number: profile?.phone_number || "",
    location: profile?.location || "",
    current_employer: profile?.current_employer || "",
    agreed_to_nda: !!profile?.agreed_to_nda,
    agreed_to_pledge: !!profile?.agreed_to_pledge,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const email = user?.email || profile?.user_email || "";

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.phone_number.trim() || !form.location.trim() || !form.current_employer.trim()) {
      setError("Please fill in your phone number, location, and current employer.");
      return;
    }
    if (!form.agreed_to_nda || !form.agreed_to_pledge) {
      setError("Please review and agree to both the NDA and the Community Pledge to continue.");
      return;
    }
    setSaving(true);
    try {
      await base44.functions.invoke("updateMyMemberProfile", {
        phone_number: form.phone_number.trim(),
        location: form.location.trim(),
        current_employer: form.current_employer.trim(),
        agreed_to_nda: true,
        agreed_to_pledge: true,
      });
      await checkAppState();
      // Full reload so the layout gate re-evaluates with the updated profile.
      window.location.href = "/";
    } catch (err) {
      setError(err?.data?.error || err?.message || "Something went wrong. Please try again.");
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#12ccf7] border-2 border-black shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center mb-4">
            <ShieldCheck className="w-6 h-6 text-black" />
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-black">One last step</h1>
          <p className="text-black/60 text-sm mt-2 max-w-md">
            Before you can access the GAIN Power community, confirm your details and agree to the Non-Disclosure Agreement and Community Pledge.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 bg-white border-2 border-black rounded-2xl p-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          {/* Email — established on login, read-only */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-black/50 mb-1.5 block">Email</label>
            <input
              value={email}
              readOnly
              className={INPUT + " bg-black/5 text-black/60 cursor-not-allowed"}
            />
            <p className="text-[11px] text-black/40 mt-1">Verified through your GAIN ID login.</p>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-black/50 mb-1.5 block">Phone Number *</label>
            <input
              type="tel"
              value={form.phone_number}
              onChange={(e) => set("phone_number", e.target.value)}
              required
              placeholder="(555) 123-4567"
              className={INPUT}
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-black/50 mb-1.5 block">Location *</label>
            <input
              value={form.location}
              onChange={(e) => set("location", e.target.value)}
              required
              placeholder="City, State"
              className={INPUT}
            />
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-black/50 mb-1.5 block">Current Employer *</label>
            <input
              value={form.current_employer}
              onChange={(e) => set("current_employer", e.target.value)}
              required
              placeholder="Campaign, organization, or employer"
              className={INPUT}
            />
          </div>

          <div className="space-y-3 pt-2">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.agreed_to_nda}
                onChange={(e) => set("agreed_to_nda", e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#12ccf7]"
              />
              <span className="text-xs text-black/70 leading-relaxed">
                I have read and agree to the{" "}
                <Link to="/nda" target="_blank" rel="noopener noreferrer" className="font-bold text-[#144fd9] underline">
                  Non-Disclosure Agreement (NDA)
                </Link>
                . I understand the private beta is confidential. *
              </span>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={form.agreed_to_pledge}
                onChange={(e) => set("agreed_to_pledge", e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#12ccf7]"
              />
              <span className="text-xs text-black/70 leading-relaxed">
                I have read and agree to the{" "}
                <Link to="/code-of-conduct" target="_blank" rel="noopener noreferrer" className="font-bold text-[#144fd9] underline">
                  Community Pledge &amp; Code of Conduct
                </Link>
                . *
              </span>
            </label>
          </div>

          {error && <p className="text-red-500 text-xs font-medium">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-black text-white py-3.5 rounded-full font-bold uppercase tracking-wider text-xs hover:bg-black/80 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {saving ? "Saving…" : "Complete & Enter GAIN Power"}
            {!saving && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <p className="text-center text-[11px] text-black/40 mt-5 flex items-center justify-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5" /> Your details stay private and are never shared outside the community.
        </p>
      </div>
    </div>
  );
}