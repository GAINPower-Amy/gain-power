import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Globe, KeyRound, ArrowRight, Loader2 } from "lucide-react";

const BYPASS_KEY = "gainpower_region_bypass";
// This gate guards account creation, so everyone who passes it lands on the
// registration form — never the sign-in page.
const REGISTER_PATH = "/register";

export default function RegionGate() {
  const navigate = useNavigate();
  const [region, setRegion] = useState(null); // { allowed, country, country_name }
  const [checking, setChecking] = useState(true);
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");

  // Detect the visitor's region on mount. US/RW visitors skip straight to
  // registration; already-bypassed visitors (valid code entered this session)
  // also continue there.
  useEffect(() => {
    (async () => {
      const bypass = sessionStorage.getItem(BYPASS_KEY);
      if (bypass) {
        navigate(REGISTER_PATH, { replace: true });
        return;
      }
      try {
        const res = await base44.functions.invoke("detectRegion", {});
        const data = res?.data || {};
        if (data.allowed) {
          navigate(REGISTER_PATH, { replace: true });
          return;
        }
        setRegion(data);
      } catch {
        // If detection fails, do not block — let them register rather than trap them.
        navigate(REGISTER_PATH, { replace: true });
      } finally {
        setChecking(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleContinue = async (e) => {
    e.preventDefault();
    setError("");
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) { setError("Enter your access code to continue."); return; }
    setVerifying(true);
    try {
      const res = await base44.functions.invoke("validateAccessCode", { code: trimmed });
      if (res?.data?.valid) {
        try { sessionStorage.setItem(BYPASS_KEY, "1"); } catch {}
        navigate(REGISTER_PATH, { replace: true });
      } else {
        setError(res?.data?.error || "That code is not valid.");
      }
    } catch (err) {
      setError(err?.response?.data?.error || err?.data?.error || "Could not verify that code. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  if (checking || !region) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <Loader2 className="w-7 h-7 text-white/40 animate-spin" />
      </div>
    );
  }

  const detected = region.country_name || region.country || "your region";

  return (
    <div className="min-h-screen flex items-center justify-center bg-black px-4">
      <div className="w-full max-w-md text-center">
        <div className="w-16 h-16 mx-auto mb-6 rounded-full border border-white/15 flex items-center justify-center">
          <Globe className="w-8 h-8 text-white/60" />
        </div>

        <h1 className="text-3xl font-black text-white tracking-tight mb-3">
          Not available in your region
        </h1>
        <p className="text-white/55 text-sm leading-relaxed mb-1">
          GAIN Power is currently available in the United States (we detected {detected}).
        </p>
        <p className="text-white/70 text-sm leading-relaxed mb-8">
          If you have a private access code, enter it below to continue.
        </p>

        <form onSubmit={handleContinue} className="space-y-4">
          <div className="relative">
            <KeyRound className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Access code"
              autoComplete="off"
              spellCheck={false}
              className="w-full h-12 pl-11 pr-4 rounded-full bg-white/[0.06] border border-white/15 text-white placeholder-white/35 text-sm tracking-wider focus:outline-none focus:border-[#bffa30]/60 focus:bg-white/[0.08] transition-colors"
            />
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <button
            type="submit"
            disabled={verifying}
            className="w-full h-12 rounded-full bg-[#bffa30] text-black font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#bffa30]/90 disabled:opacity-60 transition-colors"
          >
            {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Continue <ArrowRight className="w-4 h-4" /></>}
          </button>
        </form>

        <p className="text-white/30 text-[11px] mt-8 leading-relaxed">
          Need a code? Reach out to the GAIN Power team for a private access invitation.
        </p>
      </div>
    </div>
  );
}