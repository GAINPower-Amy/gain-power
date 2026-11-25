import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { safeAuthReturn, safeSignupReturn } from "@/lib/authReturn";
import { getSignupSource } from "@/lib/signupSource";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ShieldCheck, Phone, Mail, Lock } from "lucide-react";

// Foreign visitors must enter a private access code on the region gate before
// they can reach registration. A session bypass (set after a valid code) skips
// the redirect so a verified foreign visitor can complete sign-up.
const REGION_BYPASS_KEY = "gainpower_region_bypass";

// Capture granular SMS messaging consent at account creation so the
// post-sign-up onboarding flow can persist it to the member profile. Keys are
// intentionally separate (marketing vs transactional) per TCPA best practice.
const persistConsent = ({ phone, marketing, transactional }) => {
  try {
    window.sessionStorage.setItem(
      "gain_sms_signup_consent",
      JSON.stringify({ phone, marketing, transactional, consentedAt: new Date().toISOString() })
    );
  } catch (e) {
    /* sessionStorage may be unavailable in private mode — fail silently */
  }
};

// Resolve a same-origin returnTo so each sign-up path lands the member back
// where they were heading (falls back to the home dashboard).
const returnTo = safeAuthReturn(new URLSearchParams(window.location.search).get("returnTo"), "/");
// Sign-ups that start on the Campaign Professionals microsite return there once
// the emailed code is verified.
const afterSignup = safeSignupReturn(new URLSearchParams(window.location.search).get("returnTo"), returnTo);

export default function Register() {
  const [phone, setPhone] = useState("");
  const [marketing, setMarketing] = useState(false);
  const [transactional, setTransactional] = useState(false);
  const [legal, setLegal] = useState(false);
  const [nda, setNda] = useState(false);
  const [coc, setCoc] = useState(false);
  const [touched, setTouched] = useState(false);

  // Geo gate: send foreign visitors to the region gate unless they already
  // entered a valid access code this session.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (sessionStorage.getItem(REGION_BYPASS_KEY)) return;
        const res = await base44.functions.invoke("detectRegion", {});
        const data = res?.data || {};
        if (!cancelled && data.allowed === false) {
          window.location.href = "/region-gate";
        }
      } catch {
        // Detection failure must never block registration.
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Email/password registration state
  const [step, setStep] = useState("consent"); // 'consent' | 'otp'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Registration and optional text-message consent validation
  const wantsMessages = marketing || transactional;
  const phoneValid = phone.trim().length >= 10;
  const consentError = touched && phone.trim().length > 0 && !wantsMessages;
  const phoneError = touched && wantsMessages && !phoneValid;
  // Both native email and Google signup require all three agreements.
  const agreementsAccepted = legal && nda && coc;
  const canContinue = agreementsAccepted && (!wantsMessages || phoneValid);

  // Email/password validation
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const passwordsMatch = password.length >= 8 && password === confirm;
  const canEmailRegister = canContinue && emailValid && passwordsMatch;

  const formatPhone = (raw) => {
    const digits = raw.replace(/\D/g, "").slice(0, 11);
    if (digits.length === 0) return "";
    const hasOne = digits.startsWith("1");
    const rest = hasOne ? digits.slice(1) : digits;
    const p1 = rest.slice(0, 3);
    const p2 = rest.slice(3, 6);
    const p3 = rest.slice(6, 10);
    let out = hasOne ? "+1 " : "+1 ";
    if (p1) out += `(${p1}`;
    if (p1.length === 3) out += ") ";
    if (p2) out += p2;
    if (p2.length === 3) out += "-";
    if (p3) out += p3;
    return out;
  };

  // Google sign-up requires the same agreements and optional SMS validation,
  // because the provider redirect creates the account.
  const handleGoogle = () => {
    setTouched(true);
    if (!canContinue) return;
    if (wantsMessages) persistConsent({ phone: phone.trim(), marketing, transactional });
    base44.auth.loginWithProvider("google", returnTo);
  };

  // Email/password: register does NOT log in; user is unverified → OTP step.
  const handleEmailRegister = async (e) => {
    e.preventDefault();
    setTouched(true);
    setError("");
    if (!canEmailRegister) return;
    setLoading(true);
    try {
      if (wantsMessages) persistConsent({ phone: phone.trim(), marketing, transactional });
      await base44.auth.register({ email, password });
      setStep("otp");
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Could not create your account.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await base44.auth.verifyOtp({ email, otpCode });
      const token = res?.access_token;
      if (!token) throw new Error("Verification did not complete. Please try again.");
      await base44.auth.setToken(token);
      // Record where this member arrived from before the redirect clears the page.
      try {
        await base44.functions.invoke("recordSignupSource", { ...getSignupSource(), email });
      } catch {
        // Attribution is best-effort — never block a verified sign-up.
      }
      window.location.href = afterSignup; // hard redirect — auth provider re-initializes
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "That code didn't work. Try again.");
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError("");
    try {
      await base44.auth.resendOtp(email);
    } catch (e) {
      /* ignore resend failures */
    }
  };

  // ---- OTP verification step ----
  if (step === "otp") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f4f4] px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-2xl border border-black/10 shadow-sm p-8">
          <div className="text-center mb-6">
            <Mail className="w-11 h-11 mx-auto mb-4 text-[#144fd9]" />
            <h1 className="text-2xl font-black tracking-tight text-black">Check your email</h1>
            <p className="text-black/60 mt-2 text-sm">
              We sent a verification code to <span className="font-semibold text-black">{email}</span>. Enter it below to finish creating your account.
            </p>
          </div>
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <Label htmlFor="otp" className="text-xs font-semibold text-black/60">Verification code</Label>
              <Input
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                className="mt-1 h-11 text-center tracking-[0.4em] font-bold"
                required
              />
            </div>
            {error && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</p>}
            <Button type="submit" className="w-full h-11 font-bold bg-[#144fd9] text-white hover:bg-[#144fd9]/90" disabled={loading || otpCode.length < 4}>
              {loading ? "Verifying…" : "Verify & continue"}
            </Button>
          </form>
          <button onClick={handleResendOtp} className="block mx-auto mt-4 text-xs text-[#144fd9] hover:underline">
            Didn't get a code? Resend
          </button>
        </div>
      </div>
    );
  }

  // ---- Consent + registration step ----
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f4f4] px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl border border-black/10 shadow-sm p-8">
        <div className="text-center">
          <ShieldCheck className="w-11 h-11 mx-auto mb-4 text-[#144fd9]" />
          <h1 className="text-2xl font-black tracking-tight text-black">Create or access your account</h1>
          <p className="text-black/60 mt-2 mb-6 text-sm">
            Sign up with Google or email and password. Text-message updates are optional.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={handleGoogle}
          disabled={loading}
          className="w-full h-11 mt-3 font-semibold bg-white text-black border-black/20 hover:bg-black/5"
        >
          <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38z"/>
          </svg>
          Continue with Google
        </Button>

        <div className="flex items-center gap-3 my-6">
          <div className="h-px flex-1 bg-black/10" />
          <span className="text-xs text-black/40 font-medium uppercase">or</span>
          <div className="h-px flex-1 bg-black/10" />
        </div>

        <div className="space-y-5">
          {/* Phone number */}
          <div>
            <label htmlFor="sms-phone" className="block text-sm font-semibold text-black mb-1.5">
              Mobile Phone Number <span className="text-black/40 font-normal">(optional — only needed for text messages)</span>
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-black/40" />
              <Input
                id="sms-phone"
                inputMode="tel"
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={phone}
                onChange={(e) => setPhone(formatPhone(e.target.value))}
                className="pl-9"
              />
            </div>
            {phoneError && (
              <p className="text-xs text-red-600 mt-1">Enter a valid mobile number to receive the text messages you selected.</p>
            )}
          </div>

          {/* SMS consent — optional, never pre-checked */}
          <div>
            <p className="block text-sm font-semibold text-black mb-2">
              Text Messages <span className="text-black/40 font-normal">(optional)</span>
            </p>
            <p className="text-xs text-black/60 mb-3">
              By checking a box below, I agree to receive recurring automated text messages from GAIN Power at the mobile number provided. Consent is not a condition of registration or any purchase.
            </p>
            <div className="space-y-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <Checkbox checked={marketing} onCheckedChange={(v) => setMarketing(v === true)} className="mt-0.5" />
                <span className="text-sm text-black">
                  <span className="font-semibold">Promotional &amp; informational messages</span>
                  <span className="block text-black/60 mt-0.5">
                    News, trainings, events, job alerts, member offers and ways to support GAIN Power. Frequency varies (approx. 4–6 msgs/month).
                  </span>
                </span>
              </label>
              <label className="flex items-start gap-3 cursor-pointer">
                <Checkbox checked={transactional} onCheckedChange={(v) => setTransactional(v === true)} className="mt-0.5" />
                <span className="text-sm text-black">
                  <span className="font-semibold">Account &amp; application messages</span>
                  <span className="block text-black/60 mt-0.5">
                    Application status updates, account alerts, and reminders. Frequency depends on your activity.
                  </span>
                </span>
              </label>
            </div>
            {consentError && (
              <p className="text-xs text-red-600 mt-1.5">Check a message type to get texts at this number, or clear the number to skip texts.</p>
            )}
          </div>

          {/* Legal consent — required */}
          <label className="flex items-start gap-3 cursor-pointer">
            <Checkbox checked={legal} onCheckedChange={(v) => setLegal(v === true)} className="mt-0.5" />
            <span className="text-sm text-black">
              I have read and agree to the{" "}
              <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-[#144fd9] font-medium hover:underline">Terms of Use</a>{" "}
              and{" "}
              <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-[#144fd9] font-medium hover:underline">Privacy Policy</a>.
              <span className="text-red-600"> *</span>
            </span>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <Checkbox checked={nda} onCheckedChange={(v) => setNda(v === true)} className="mt-0.5" />
            <span className="text-sm text-black">
              I agree to the{" "}
              <a href="/nda" target="_blank" rel="noopener noreferrer" className="text-[#144fd9] font-medium hover:underline">Non-Disclosure Agreement</a>.
              <span className="text-red-600"> *</span>
            </span>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <Checkbox checked={coc} onCheckedChange={(v) => setCoc(v === true)} className="mt-0.5" />
            <span className="text-sm text-black">
              I have read and agree to the{" "}
              <a href="/code-of-conduct" target="_blank" rel="noopener noreferrer" className="text-[#144fd9] font-medium hover:underline">Code of Conduct</a>.
              <span className="text-red-600"> *</span>
            </span>
          </label>

          {touched && !agreementsAccepted && (
            <p className="text-xs text-red-600 -mt-2">Accept the Terms of Use, NDA, and Code of Conduct to continue.</p>
          )}

          {/* Email + password registration */}
          <form onSubmit={handleEmailRegister} className="space-y-3 pt-1">
            <div>
              <Label htmlFor="reg-email" className="text-xs font-semibold text-black/60">Email</Label>
              <div className="relative mt-1">
                <Mail className="w-4 h-4 text-black/30 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="pl-9 h-11"
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="reg-password" className="text-xs font-semibold text-black/60">Password</Label>
              <div className="relative mt-1">
                <Lock className="w-4 h-4 text-black/30 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="pl-9 h-11"
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="reg-confirm" className="text-xs font-semibold text-black/60">Confirm password</Label>
              <div className="relative mt-1">
                <Lock className="w-4 h-4 text-black/30 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  id="reg-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Re-enter password"
                  className="pl-9 h-11"
                  required
                />
              </div>
              {touched && password && confirm && password !== confirm && (
                <p className="text-xs text-red-600 mt-1">Passwords do not match.</p>
              )}
            </div>

            {error && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</p>}

            <Button type="submit" className="w-full h-11 font-bold bg-black text-white hover:bg-black/85" disabled={loading || !canEmailRegister}>
              {loading ? "Creating account…" : "Create account with email"}
            </Button>
            {legal && !canEmailRegister && (
              <p className="text-center text-xs text-black/50 -mt-1">
                {!emailValid ? "Enter a valid email." : !passwordsMatch ? "Passwords must match and be at least 8 characters." : ""}
              </p>
            )}
          </form>

          {/* Disclosure footer */}
          <div className="bg-[#f4f4f4] border border-black/5 rounded-xl p-4 text-xs text-black/70 leading-relaxed">
            <p><span className="font-semibold">Msg &amp; data rates may apply.</span> Message frequency varies by message type. Text messages are optional and are not required to create an account.</p>
            <p className="mt-2">We do not sell or share your mobile number or opt-in consent with third parties for their marketing.</p>
            <p className="mt-2">Reply <span className="font-semibold">STOP</span> to opt out of any or all messages at any time. Reply <span className="font-semibold">HELP</span> for help or contact us at support@gainpower.org.</p>
            <p className="mt-2">For more information, see our{" "}
              <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-[#144fd9] font-medium hover:underline">Terms of Use</a>{" "}
              and{" "}
              <a href="/privacy" className="text-[#144fd9] font-medium hover:underline">Privacy Policy</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}