import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import TurnstileWidget from "@/components/shared/TurnstileWidget";
import { getSignupSource } from "@/lib/signupSource";

const INPUT = "w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#12ccf7]/60 placeholder:text-white/25 transition-colors";

const REQUIRED_FIELDS = [
  { key: "first_name", label: "First name" },
  { key: "last_name", label: "Last name" },
  { key: "email", label: "Email address" },
  { key: "phone_number", label: "Phone number" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s().-]{6,}$/;

// A fixed list so answers can be counted, plus a write-in for everything else.
const HEARD_OPTIONS = [
  "LinkedIn",
  "Instagram",
  "X / Twitter",
  "A GAIN Power email",
  "A friend or colleague",
  "An event",
  "Google or another search",
  "A job posting",
  "Other",
];

function validate(form) {
  const errors = {};
  for (const f of REQUIRED_FIELDS) {
    if (!String(form[f.key] || "").trim()) errors[f.key] = `${f.label} is required.`;
  }
  if (form.email && !EMAIL_RE.test(form.email.trim())) errors.email = "Enter a valid email address.";
  if (form.phone_number && !PHONE_RE.test(form.phone_number.trim())) errors.phone_number = "Enter a valid phone number.";
  if (!form.agreed_to_nda) errors.agreed_to_nda = "You must agree to the NDA to join the waitlist.";
  if (!form.agreed_to_code_of_conduct) errors.agreed_to_code_of_conduct = "You must agree to the Code of Conduct to join the waitlist.";
  if (!form.how_heard || (form.how_heard === "Other" && !String(form.how_heard_other || "").trim())) {
    errors.how_heard = "Please tell us how you heard about GAIN Power.";
  }
  return errors;
}

export default function WaitlistHero() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const startedAtRef = useRef(Date.now());
  const [honeypot, setHoneypot] = useState("");
  const [tsEnabled, setTsEnabled] = useState(false);
  const [tsToken, setTsToken] = useState("");
  const [formError, setFormError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [form, setForm] = useState(() => {
    // Pre-fill bypass code from URL param (e.g. /waitlist?code=ADVISOR50)
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code") || params.get("ref") || "";
    if (code) localStorage.setItem("gainpower_bypass_code", code);
    return { first_name: "", last_name: "", email: "", phone_number: "", organization: "", state: "", how_heard: "", how_heard_other: "", wants_beta_invite: false, sms_opt_in: false, agreed_to_nda: false, agreed_to_code_of_conduct: false, referred_by: code };
  });

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    // Clear that field's error as the user corrects it
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const errors = validate(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormError("Please fill in the required fields to join the waitlist.");
      return;
    }
    if (tsEnabled && !tsToken) {
      setFormError("Please complete the human check, then try again.");
      return;
    }
    setLoading(true);
    try {
      const res = await base44.functions.invoke("submitAccessApplication", {
        form: {
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          full_name: `${form.first_name} ${form.last_name}`.trim(),
          email: form.email.trim(),
          phone_number: form.phone_number.trim(),
          sms_opt_in: form.sms_opt_in,
          organization: form.organization.trim(),
          state: form.state.trim(),
          wants_beta_invite: form.wants_beta_invite,
          agreed_to_nda: form.agreed_to_nda,
          agreed_to_code_of_conduct: form.agreed_to_code_of_conduct,
          why_join: "Joined from the waitlist landing page",
          how_heard: form.how_heard === "Other" ? form.how_heard_other.trim() : form.how_heard,
          referred_by: form.referred_by || "",
          ...getSignupSource(),
        },
        honeypot,
        started_at: startedAtRef.current,
        turnstile_token: tsToken,
      });
      const data = res?.data || {};
      if (data.success === false) {
        if (data.geo_blocked) {
          setFormError(data.message || "GAIN Power is currently only available in the United States.");
        } else {
          setFormError(data.message || "Please double-check your name, email, and phone number and try again.");
        }
      } else {
        setSubmitted(true);
      }
    } catch (err) {
      const msg = (err?.message || err?.error || "").toLowerCase();
      if (msg.includes("duplicate") || msg.includes("already") || msg.includes("exists")) {
        setFormError("You're already on the waitlist with this email.");
      } else if (msg.includes("email")) {
        setFormError("That email looks invalid. Please double-check it.");
      } else if (msg.includes("phone")) {
        setFormError("That phone number looks invalid. Please double-check it.");
      } else if (msg.includes("geo")) {
        setFormError("GAIN Power is currently only available in the United States.");
      } else {
        setFormError("Something went wrong on our end. Please try again, or email us at hello@gainpower.org.");
      }
    }
    setLoading(false);
  };

  if (submitted) {
    return (
      <section className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden bg-black">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#12ccf7]/10 rounded-full blur-[120px]" />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="relative text-center max-w-md"
        >
          <div className="w-16 h-16 rounded-full bg-[#12ccf7]/10 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-8 h-8 text-[#12ccf7]" />
          </div>
          <p className="text-[10px] font-black tracking-[0.3em] text-[#12ccf7] mb-3">YOU'RE ON THE LIST</p>
          <h2 className="text-3xl font-black text-white mb-4">Welcome to the movement.</h2>
          <p className="text-white/50 text-sm leading-relaxed mb-8">
            Your application is in. We're onboarding members in waves — you'll get an email the moment your spot opens up. In the meantime, tell your allies.
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => navigator.share?.({ title: "GAIN Power", text: "Join me on the GAIN Power waitlist", url: window.location.href })}
              className="px-5 py-2.5 rounded-full border border-white/15 text-white/70 text-xs font-semibold hover:bg-white/5 transition-colors"
            >
              Share with allies
            </button>
            <Link to="/login" className="px-5 py-2.5 rounded-full bg-white/5 border border-white/15 text-white/70 text-xs font-semibold hover:bg-white/10 transition-colors">
              Already have an account?
            </Link>
          </div>
        </motion.div>
      </section>
    );
  }

  return (
    <section className="relative min-h-screen flex flex-col justify-center px-4 sm:px-6 overflow-hidden bg-black">
      {/* Animated background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#12ccf7]/10 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#12ccf7]/5 rounded-full blur-[120px]" />

      <div className="relative max-w-4xl mx-auto text-center pt-20">
        <div className="flex items-center justify-center gap-2 mb-10">
          <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png" alt="" className="w-9 h-9 rounded-lg" />
          <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/c0540f4fb_WhiteOfficial2023GAINPowerLogowide2500x500px.png" alt="GAIN Power" className="h-6 w-auto" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#12ccf7]/10 border border-[#12ccf7]/30 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[#12ccf7] animate-pulse" />
            <span className="text-[10px] font-black tracking-[0.25em] text-[#12ccf7]">PRIVATE BETA · REQUEST ACCESS</span>
          </span>

          <h1 className="text-4xl sm:text-6xl font-black text-white leading-[1.05] mb-6">
            The home for people<br />who <span className="text-[#12ccf7]">defend democracy.</span>
          </h1>
          <p className="text-white/50 text-base sm:text-lg leading-relaxed max-w-xl mx-auto mb-10">
            Jobs, consultants, community, trainings, and thought leadership — all in one place built for the progressive movement. We're onboarding in waves. Get on the list.
          </p>
        </motion.div>

        {/* Email capture */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="max-w-md mx-auto"
        >
          <form onSubmit={handleSubmit} className="bg-white/[0.04] border border-white/10 rounded-2xl p-5 space-y-3 backdrop-blur-sm" noValidate>
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="text-white/40 font-medium">Fields marked <span className="text-[#12ccf7]">*</span> are required</span>
            </div>
            <div className="rounded-lg border border-[#eb00b0]/40 bg-[#eb00b0]/10 px-3 py-2.5 mb-1">
              <p className="text-[#eb00b0] text-xs font-semibold leading-relaxed">
                This site is in Beta and under confidential NDA.
              </p>
              <p className="text-[#eb00b0]/70 text-[11px] leading-relaxed mt-0.5">
                Some content is AI-generated and may contain mistakes. Do not share or republish anything you see here.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <input
                  value={form.first_name}
                  onChange={(e) => setField("first_name", e.target.value)}
                  placeholder="First name *"
                  className={`${INPUT} ${fieldErrors.first_name ? "border-red-400/70 focus:border-red-400" : ""}`}
                  aria-invalid={!!fieldErrors.first_name}
                />
                {fieldErrors.first_name && <p className="text-red-400 text-[11px] mt-1 text-left">{fieldErrors.first_name}</p>}
              </div>
              <div>
                <input
                  value={form.last_name}
                  onChange={(e) => setField("last_name", e.target.value)}
                  placeholder="Last name *"
                  className={`${INPUT} ${fieldErrors.last_name ? "border-red-400/70 focus:border-red-400" : ""}`}
                  aria-invalid={!!fieldErrors.last_name}
                />
                {fieldErrors.last_name && <p className="text-red-400 text-[11px] mt-1 text-left">{fieldErrors.last_name}</p>}
              </div>
            </div>
            <div>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
                placeholder="Email address *"
                className={`${INPUT} ${fieldErrors.email ? "border-red-400/70 focus:border-red-400" : ""}`}
                aria-invalid={!!fieldErrors.email}
              />
              {fieldErrors.email && <p className="text-red-400 text-[11px] mt-1 text-left">{fieldErrors.email}</p>}
              <p className="text-white/35 text-[11px] leading-relaxed text-left mt-1.5">
                Use an address that identifies you. We respect your privacy, and we ask you to respect our need to know who we're admitting. Alias and relay addresses can't be approved.
              </p>
            </div>
            <div>
              <input
                type="tel"
                value={form.phone_number}
                onChange={(e) => setField("phone_number", e.target.value)}
                placeholder="Phone number *"
                className={`${INPUT} ${fieldErrors.phone_number ? "border-red-400/70 focus:border-red-400" : ""}`}
                aria-invalid={!!fieldErrors.phone_number}
              />
              {fieldErrors.phone_number && <p className="text-red-400 text-[11px] mt-1 text-left">{fieldErrors.phone_number}</p>}
            </div>
            <div>
              <select
                value={form.how_heard}
                onChange={(e) => setField("how_heard", e.target.value)}
                className={`${INPUT} appearance-none [color-scheme:dark] ${fieldErrors.how_heard ? "border-red-400/70 focus:border-red-400" : ""}`}
                aria-invalid={!!fieldErrors.how_heard}
              >
                <option value="" disabled>How did you hear about GAIN Power? *</option>
                {HEARD_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
              {form.how_heard === "Other" && (
                <input
                  value={form.how_heard_other}
                  onChange={(e) => setField("how_heard_other", e.target.value)}
                  placeholder="Tell us where *"
                  className={`${INPUT} mt-2`}
                />
              )}
              {fieldErrors.how_heard && <p className="text-red-400 text-[11px] mt-1 text-left">{fieldErrors.how_heard}</p>}
            </div>
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.sms_opt_in}
                onChange={(e) => setField("sms_opt_in", e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-white/30 bg-white/5 accent-[#12ccf7] shrink-0"
              />
              <span className="text-white/60 text-xs leading-relaxed">
                Yes — text me updates about my application and access. (Optional. Message frequency varies. Reply STOP to opt out.)
              </span>
            </label>
            <input
              value={form.organization}
              onChange={(e) => setField("organization", e.target.value)}
              placeholder="Organization (campaign, nonprofit, PAC, etc.)"
              className={INPUT}
            />
            <input
              value={form.state}
              onChange={(e) => setField("state", e.target.value)}
              placeholder="State (e.g. NY, CA, TX)"
              className={INPUT}
            />
            <input
              value={form.referred_by}
              onChange={(e) => setField("referred_by", e.target.value)}
              placeholder="Access code (if you have one)"
              className={INPUT}
            />
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.wants_beta_invite}
                onChange={(e) => setField("wants_beta_invite", e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-white/30 bg-white/5 accent-[#12ccf7] shrink-0"
              />
              <span className="text-white/60 text-xs leading-relaxed">
                Yes — invite me to the beta site so I can start exploring and testing early.
              </span>
            </label>
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.agreed_to_nda}
                onChange={(e) => setField("agreed_to_nda", e.target.checked)}
                required
                className={`mt-0.5 w-4 h-4 rounded border-white/30 bg-white/5 accent-[#12ccf7] shrink-0 ${fieldErrors.agreed_to_nda ? "border-red-400/70" : ""}`}
              />
              <span className="text-white/60 text-xs leading-relaxed">
                I agree to the GAIN Power <Link to="/nda" target="_blank" className="text-[#12ccf7] underline hover:text-white font-medium">Non-Disclosure Agreement</Link> and will keep platform content, member information, and pre-launch materials confidential. <span className="text-[#12ccf7]">*</span>
              </span>
            </label>
            {fieldErrors.agreed_to_nda && <p className="text-red-400 text-[11px] text-left">{fieldErrors.agreed_to_nda}</p>}
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.agreed_to_code_of_conduct}
                onChange={(e) => setField("agreed_to_code_of_conduct", e.target.checked)}
                required
                className={`mt-0.5 w-4 h-4 rounded border-white/30 bg-white/5 accent-[#12ccf7] shrink-0 ${fieldErrors.agreed_to_code_of_conduct ? "border-red-400/70" : ""}`}
              />
              <span className="text-white/60 text-xs leading-relaxed">
                I have read and agree to the GAIN Power <Link to="/code-of-conduct" target="_blank" className="text-[#12ccf7] underline hover:text-white font-medium">Code of Conduct</Link>. <span className="text-[#12ccf7]">*</span>
              </span>
            </label>
            {fieldErrors.agreed_to_code_of_conduct && <p className="text-red-400 text-[11px] text-left">{fieldErrors.agreed_to_code_of_conduct}</p>}
            <div className="absolute left-[-9999px] top-[-9999px]" aria-hidden="true">
              <input type="text" tabIndex={-1} value={honeypot} onChange={(e) => setHoneypot(e.target.value)} autoComplete="off" />
            </div>
            <TurnstileWidget onToken={setTsToken} onEnabled={setTsEnabled} />
            {formError && (
              <p className="text-red-400 text-xs text-center font-medium bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
                {formError}
              </p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-xl font-bold py-3.5 text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Joining...</> : <>Join the waitlist <ArrowRight className="w-4 h-4" /></>}
            </button>
            <p className="text-white/25 text-[11px] text-center">No spam. We'll only email you about your access.</p>
          </form>
        </motion.div>

      </div>
    </section>
  );
}