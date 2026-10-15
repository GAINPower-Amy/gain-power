import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { ShieldCheck, Phone } from "lucide-react";

// Capture granular SMS messaging consent at account creation so the post-SSO
// onboarding flow can persist it to the member profile. Keys are intentionally
// separate (marketing vs transactional) per TCPA best practice and the spec.
const persistConsent = ({ phone, marketing, transactional }) => {
  try {
    window.sessionStorage.setItem(
      "gain_sms_signup_consent",
      JSON.stringify({ phone, marketing, transactional, consentedAt: new Date().toISOString() })
    );
  } catch (e) {
    /* sessionStorage may be unavailable in private mode — fail silently, SSO still proceeds */
  }
};

export default function Register() {
  const [phone, setPhone] = useState("");
  const [marketing, setMarketing] = useState(false);
  const [transactional, setTransactional] = useState(false);
  const [legal, setLegal] = useState(false);
  const [touched, setTouched] = useState(false);

  // SSO is the only account-creation path. Text-message consent is OPTIONAL:
  // TCPA / A2P 10DLC rules require that SMS consent is never a condition of
  // signing up. Only the Terms + Privacy checkbox is required. A phone number is
  // required only if the member opts in to a text-message category.
  const wantsMessages = marketing || transactional;
  const phoneValid = phone.trim().length >= 10;
  const consentError = touched && phone.trim().length > 0 && !wantsMessages;
  const phoneError = touched && wantsMessages && !phoneValid;
  const canContinue = legal && (!wantsMessages || phoneValid);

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

  const handleSubmit = () => {
    setTouched(true);
    if (!canContinue) return;
    if (wantsMessages) persistConsent({ phone: phone.trim(), marketing, transactional });
    base44.auth.loginWithProvider("sso", "/");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f4f4] px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl border border-black/10 shadow-sm p-8">
        <div className="text-center">
          <ShieldCheck className="w-11 h-11 mx-auto mb-4 text-[#144fd9]" />
          <h1 className="text-2xl font-black tracking-tight text-black">Create or access your GAIN ID</h1>
          <p className="text-black/60 mt-2 mb-6 text-sm">
            Account creation and sign-in are handled securely through GAIN ID. Text-message updates are optional.
          </p>
        </div>

        {/* SMS consent form */}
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
              {/* Marketing consent */}
              <label className="flex items-start gap-3 cursor-pointer">
                <Checkbox
                  checked={marketing}
                  onCheckedChange={(v) => setMarketing(v === true)}
                  className="mt-0.5"
                />
                <span className="text-sm text-black">
                  <span className="font-semibold">Promotional &amp; informational messages</span>
                  <span className="block text-black/60 mt-0.5">
                    News, trainings, events, job alerts, member offers and ways to support GAIN Power. Frequency varies (approx. 4–6 msgs/month).
                  </span>
                </span>
              </label>

              {/* Transactional consent */}
              <label className="flex items-start gap-3 cursor-pointer">
                <Checkbox
                  checked={transactional}
                  onCheckedChange={(v) => setTransactional(v === true)}
                  className="mt-0.5"
                />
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
            <Checkbox
              checked={legal}
              onCheckedChange={(v) => setLegal(v === true)}
              className="mt-0.5"
            />
            <span className="text-sm text-black">
              I have read and agree to the{" "}
              <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-[#144fd9] font-medium hover:underline">Terms of Use</a>{" "}
              and{" "}
              <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-[#144fd9] font-medium hover:underline">Privacy Policy</a>.
              <span className="text-red-600"> *</span>
            </span>
          </label>

          {/* Disclosure footer */}
          <div className="bg-[#f4f4f4] border border-black/5 rounded-xl p-4 text-xs text-black/70 leading-relaxed">
            <p><span className="font-semibold">Msg &amp; data rates may apply.</span> Message frequency varies by message type. Text messages are optional and are not required to create an account.</p>
            <p className="mt-2">We do not sell or share your mobile number or opt-in consent with third parties for their marketing.</p>
            <p className="mt-2">Reply <span className="font-semibold">STOP</span> to opt out of any or all messages at any time. Reply <span className="font-semibold">HELP</span> for help or contact us at support@gainpower.app.</p>
            <p className="mt-2">For more information, see our{" "}
              <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-[#144fd9] font-medium hover:underline">Terms of Use</a>{" "}
              and{" "}
              <a href="/privacy" className="text-[#144fd9] font-medium hover:underline">Privacy Policy</a>.
            </p>
          </div>

          <Button
            onClick={handleSubmit}
            disabled={!canContinue}
            className="w-full h-12 font-bold bg-[#144fd9] text-white hover:bg-[#144fd9]/90 disabled:opacity-50"
          >
            <ShieldCheck className="w-5 h-5 mr-2" />
            Yes, Sign Me Up!
          </Button>
          {!canContinue && (
            <p className="text-center text-xs text-black/50 -mt-1">
              {legal ? "Add a valid mobile number for the text messages you selected." : "Agree to the Terms of Use and Privacy Policy to continue."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}