import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { CheckCircle2, Key, ArrowRight, Users, Briefcase, BookOpen, Zap, Building2, UserRound, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/AuthContext";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";
import TurnstileWidget from "@/components/shared/TurnstileWidget";
import WaitlistFeatures from "@/components/waitlist/WaitlistFeatures";
import WaitlistPreview from "@/components/waitlist/WaitlistPreview";
import GeoBlockedScreen from "@/components/waitlist/GeoBlockedScreen";

const PERKS = [
  { icon: Users, label: "People Directory", desc: "Find and connect with thousands of pro-democracy professionals" },
  { icon: Briefcase, label: "Jobs Board", desc: "Exclusive political jobs and campaign opportunities" },
  { icon: BookOpen, label: "Training Library", desc: "Curated resources to build your political skill set" },
  { icon: Zap, label: "GAIN Exchange", desc: "Offer mentorship or find collaborators in your field" },
];

const MARKETPLACE_TYPES = [
  ["political_consulting", "Consulting Firm / Agency"],
  ["tech_data_vendor", "Technology Company / Platform"],
  ["creative_media_vendor", "Creative / Media Company"],
  ["legal_compliance_accounting", "Legal / Compliance / Accounting Firm"],
  ["fundraising_vendor", "Fundraising Firm / Consultancy"],
  ["field_organizing_vendor", "Field / Organizing Firm"],
  ["training_coaching", "Training / Leadership Organization"],
];

const DIRECTORY_TYPES = [
  ["nonprofit_advocacy", "Nonprofit / Advocacy Organization"],
  ["party_committee", "Party / Party Committee"],
  ["pac_super_pac", "PAC / Super PAC"],
  ["voter_education_registration", "Voting / Civic Engagement Organization"],
  ["labor_union", "Labor Organization"],
  ["coalition_table", "Coalition / Coalition Table"],
  ["academic_institute", "Academic / Research Institute"],
  ["candidate_campaign", "Candidate Campaign"],
  ["ballot_measure", "Ballot Measure Campaign"],
];

const ROLE_OPTIONS = [
  ["consultant", "Consultant"],
  ["freelancer_independent", "Freelancer / Independent"],
  ["campaign_staff", "Campaign Staff"],
  ["party_staff", "Party Staff"],
  ["nonprofit_staff", "Nonprofit Staff"],
  ["advocacy_staff", "Advocacy Staff"],
  ["government_staff", "Government Staff"],
  ["union_staff", "Union Staff"],
  ["union_leadership", "Union Leadership (elected)"],
  ["trainer", "Trainer"],
  ["donor", "Donor"],
  ["activist_volunteer", "Activist / Volunteer"],
  ["student_aspiring", "Student"],
  ["journalist_press", "Journalist / Press"],
  ["other", "Other"],
];

const INPUT = "w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#bffa30]/60 placeholder:text-white/25 transition-colors";

export default function Apply() {
  const urlParams = new URLSearchParams(window.location.search);
  const refCode = urlParams.get("ref") || "";
  const codeParam = urlParams.get("code") || "";
  const intentParam = urlParams.get("intent");

  const [geoStatus, setGeoStatus] = useState("checking"); // checking | allowed | blocked
  const [countryCode, setCountryCode] = useState("");

  useEffect(() => {
    (async () => {
      // A stored access code skips the geo gate (named exceptions).
      if (localStorage.getItem("gainpower_bypass_code") || codeParam || refCode) {
        if (codeParam || refCode) localStorage.setItem("gainpower_bypass_code", codeParam || refCode);
        setGeoStatus("allowed");
        return;
      }
      // Authenticated users (members/admins) never hit the geo gate.
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (isAuth) {
          setGeoStatus("allowed");
          return;
        }
      } catch {
        // proceed to geo check if auth lookup fails
      }
      try {
        // Fail open if the geo lookup is slow or unreachable (e.g. preview crawlers,
        // restricted networks) rather than trapping the visitor behind the block screen.
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 3500);
        const res = await fetch("https://ipwho.is/", { signal: controller.signal });
        clearTimeout(timeout);
        const data = await res.json();
        if (data && data.success !== false && data.country_code) {
          setCountryCode(data.country_code);
          setGeoStatus(["US", "RW"].includes(data.country_code) ? "allowed" : "blocked");
        } else {
          setGeoStatus("allowed"); // fail open if lookup returns no usable country
        }
      } catch {
        setGeoStatus("allowed"); // fail open on network error or timeout
      }
    })();
  }, [codeParam, refCode]);

  const [mode, setMode] = useState(intentParam || "choose"); // choose | code | apply | org
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [codeSuccess, setCodeSuccess] = useState(false);
  const [form, setForm] = useState({ full_name: "", email: "", phone_number: "", current_role: "", organization: "", democracy_involvement: "", why_join: "", how_heard: "", referred_by: refCode, linkedin_url: "", experience_level: "", skills_text: "", gain_looking_for: "", gain_offering: "", practitioner_status: "", roles: [], geographic_scope: "", work_states_text: "", press_credentials: "", agreed_to_nda: false, agreed_to_code_of_conduct: false });
  const [honeypot, setHoneypot] = useState("");
  const startedAtRef = useRef(Date.now());
  const [tsEnabled, setTsEnabled] = useState(false);
  const [tsToken, setTsToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [fastTrack, setFastTrack] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // New Org States
  const [orgForm, setOrgForm] = useState({ org_name: "", org_type: "", website: "", agreed_to_nda: false, agreed_to_code_of_conduct: false });
  const [orgSubmitting, setOrgSubmitting] = useState(false);
  const [orgIntent, setOrgIntent] = useState("");

  const { user, isAuthenticated: isAuth, gainAccount, checkAppState } = useAuth();
  const [showPersonalOnboarding, setShowPersonalOnboarding] = useState(false);
  const personalProfileReady = Boolean(gainAccount?.profile?.onboarding_complete);

  const handleCodeSubmit = async (e) => {
    e.preventDefault();
    setCodeError("");
    const code = codeInput.trim().toUpperCase();
    if (!code) { setCodeError("Enter your access code."); return; }
    try {
      const res = await base44.functions.invoke("validateAccessCode", { code });
      const data = res?.data || res;
      if (!data?.valid) {
        setCodeError(data?.error || "That code isn't valid.");
        return;
      }
      // localStorage is only a display hint now — the server enforces the gate
      // and owns the used_count increment, so this can't be faked from devtools.
      localStorage.setItem("gainpower_bypass_code", code);
      setCodeSuccess(true);
    } catch (err) {
      setCodeError("Could not validate code. Please try again.");
    }
  };

  const handleAppSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    if (tsEnabled && !tsToken) {
        setSubmitError("Please complete the human check below, then submit again.");
        setSubmitting(false);
        return;
    }
    if (form.roles.length === 0) {
        setSubmitError("Please select at least one role — tell us how you show up in this space.");
        setSubmitting(false);
        return;
    }
    try {
        const { work_states_text, ...rest } = form;
        const payload = {
          ...rest,
          work_states: form.geographic_scope === "specific_states"
            ? work_states_text.split(",").map(s => s.trim()).filter(Boolean)
            : [],
        };
        const res = await base44.functions.invoke("submitAccessApplication", { form: payload, honeypot, started_at: startedAtRef.current, turnstile_token: tsToken });
        if (res.data?.success === false && res.data?.duplicate) {
            setSubmitError(res.data.message);
            setSubmitting(false);
            return;
        }
        if (res.data?.status === "approved" && res.data?.tier === "Instant") {
            setCodeSuccess(true);
        } else if (res.data?.status === "approved" && res.data?.tier === "Fast-track") {
            setFastTrack(true);
        } else {
            setSubmitted(true);
        }
    } catch (err) {
        setSubmitError("An error occurred. Please try again.");
    }
    setSubmitting(false);
  };

  const handleOrgSubmit = async (e) => {
    e.preventDefault();
    if (!isAuth) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    if (!personalProfileReady) {
      setShowPersonalOnboarding(true);
      return;
    }
    setOrgSubmitting(true);
    try {
      const response = await base44.functions.invoke("createManagedOrganization", {
        organization: {
          ...orgForm,
          contact_email: user.email,
        },
      });
      if (!response?.data?.success) {
        throw new Error(response?.data?.error || "Failed to create organization.");
      }
      localStorage.setItem("gainpower_bypass_code", "ORG-FAST-TRACK");
      window.location.href = "/OrgDashboard"; // full redirect to refresh auth/layout states
    } catch (err) {
      console.error(err);
      const code = err?.response?.data?.code || err?.data?.code;
      if (code === "PERSON_PROFILE_REQUIRED") {
        setShowPersonalOnboarding(true);
      } else {
        alert(err?.response?.data?.error || err?.data?.error || "Failed to create organization.");
      }
    } finally {
      setOrgSubmitting(false);
    }
  };

  if (geoStatus === "checking") {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (geoStatus === "blocked") {
    return <GeoBlockedScreen countryCode={countryCode} onBypass={() => setGeoStatus("allowed")} />;
  }

  // Success screens
  if (submitted) return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-full bg-[#bffa30]/10 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-8 h-8 text-[#bffa30]" />
        </div>
        <p className="text-[10px] font-black tracking-[0.3em] text-[#bffa30] mb-3">YOU'RE ON THE LIST</p>
        <h2 className="text-3xl font-black text-white mb-3">Thanks for applying!</h2>
        <p className="text-white/50 text-sm leading-relaxed">We review applications within 2-3 business days. Keep doing the work — we'll see you soon.</p>
      </div>
    </div>
  );

  if (codeSuccess) return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-full bg-[#bffa30]/10 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-8 h-8 text-[#bffa30]" />
        </div>
        <p className="text-[10px] font-black tracking-[0.3em] text-[#bffa30] mb-3">ACCESS GRANTED</p>
        <h2 className="text-3xl font-black text-white mb-3">You're in!</h2>
        <p className="text-white/50 text-sm mb-8">Your account is ready. Sign in or create your account to get started.</p>
        <Button onClick={() => base44.auth.redirectToLogin()} className="bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full px-8 font-bold text-sm">
          Continue to Sign In <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    </div>
  );

  if (fastTrack) return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-full bg-[#bffa30]/10 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-8 h-8 text-[#bffa30]" />
        </div>
        <p className="text-[10px] font-black tracking-[0.3em] text-[#bffa30] mb-3">ACCESS GRANTED</p>
        <h2 className="text-3xl font-black text-white mb-3">You're approved!</h2>
        <p className="text-white/50 text-sm mb-8">Your email domain is recognized — you're approved! Sign in to get started.</p>
        <Button onClick={() => base44.auth.redirectToLogin()} className="bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full px-8 font-bold text-sm">
          Continue to Sign In <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Career center banner — the job board is live while the platform is built */}
      <a
        href="https://careercenter.gainpower.org/"
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full bg-[#12ccf7] text-black text-center px-4 py-2.5 text-sm font-semibold hover:bg-[#12ccf7]/90 transition-colors"
      >
        🛠️ We're building something new here. In the meantime, our{" "}
        <span className="underline font-bold">Career Center is live and fully functioning</span>
        {" "}→
      </a>

      {/* Employer + member entry — fixed top right */}
      <div className="fixed top-12 right-4 z-50 flex items-center gap-2">
        <a
          href="https://careercenter.gainpower.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-full bg-[#bffa30] text-black text-xs font-bold hover:bg-[#bffa30]/90 transition-colors"
        >
          Employers: Post a Job
        </a>
        <Link
          to="/login"
          className="px-4 py-2 rounded-full bg-white/5 border border-white/15 text-white/70 text-xs font-semibold hover:bg-white/10 hover:text-white transition-colors backdrop-blur-sm"
        >
          Approved members: Log in
        </Link>
      </div>

      {/* Conversion: marketing hero + join form */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-12 flex flex-col lg:flex-row gap-12 items-start">

        {/* Left: hero / value props */}
        <div className="flex-1 lg:max-w-lg">
          <div className="flex items-center gap-2 mb-10">
            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png" alt="GAIN Power" className="w-8 h-8 rounded-lg" />
            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/c0540f4fb_WhiteOfficial2023GAINPowerLogowide2500x500px.png" alt="GAIN Power" className="h-5 w-auto" />
          </div>

          <p className="text-[10px] font-black tracking-[0.35em] text-[#bffa30] mb-4">PRIVATE BETA · REQUEST ACCESS</p>
          <h1 className="text-4xl sm:text-5xl font-black leading-[1.05] mb-5">
            The home for people<br />who <span className="text-[#bffa30]">defend democracy.</span>
          </h1>
          <p className="text-white/55 text-base leading-relaxed mb-10 max-w-sm">
            Jobs, consultants, community, trainings, and thought leadership — all in one place built for the progressive movement. We're onboarding in waves. Get on the list.
          </p>

          <div className="space-y-4">
            {PERKS.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4 text-[#bffa30]" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{label}</p>
                  <p className="text-xs text-white/40">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: form panel */}
        <div className="w-full lg:w-[440px] shrink-0">
          <div className="bg-white/[0.04] border border-white/10 rounded-3xl p-8">

            {mode === "choose" && (
              <div>
                <h2 className="text-2xl font-black mb-1">Join GAIN Power</h2>
                <p className="text-white/40 text-sm mb-7">How are you looking to use the platform?</p>
                <div className="space-y-3">
                  
                  <button onClick={() => setMode("org")}
                    className="w-full bg-[#12ccf7] text-black rounded-2xl p-5 text-left hover:bg-[#12ccf7]/90 transition-colors group">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-black/60" />
                          <p className="font-black text-base">I'm an Organization / Employer</p>
                        </div>
                        <p className="text-black/60 text-xs mt-0.5 pl-6">Create an org profile and post jobs</p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-black/50 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>

                  <button onClick={() => setMode("apply")}
                    className="w-full bg-[#bffa30] text-black rounded-2xl p-5 text-left hover:bg-[#bffa30]/90 transition-colors group">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-black/60" />
                          <p className="font-black text-base">I'm a Professional</p>
                        </div>
                        <p className="text-black/55 text-xs mt-0.5 pl-6">Join the waitlist to find jobs &amp; network</p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-black/50 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>

                  <button onClick={() => setMode("code")}
                    className="w-full border border-white/15 rounded-2xl p-5 text-left hover:border-white/30 transition-colors group">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <Key className="w-4 h-4 text-white/50" />
                          <p className="font-semibold text-sm">I have an access code</p>
                        </div>
                        <p className="text-white/35 text-xs mt-0.5 pl-6">Skip the queue with an invite code</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-white/25 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                </div>
                <p className="text-center text-white/25 text-xs mt-6">
                  Already have an account?{" "}
                  <button onClick={() => base44.auth.redirectToLogin()} className="underline hover:text-white transition-colors">Sign in →</button>
                </p>
              </div>
            )}

            {mode === "org" && (
              <div>
                {showPersonalOnboarding && isAuth && (
                  <OnboardingWizard
                    user={user}
                    memberProfile={gainAccount?.profile || null}
                    allowSkip={false}
                    onComplete={async () => {
                      setShowPersonalOnboarding(false);
                      await checkAppState();
                      window.location.reload();
                    }}
                  />
                )}
                <button onClick={() => setMode("choose")} className="text-white/35 text-xs mb-6 hover:text-white transition-colors">← Back</button>
                <h2 className="text-2xl font-black mb-1">Add Your Organization</h2>
                <p className="text-white/40 text-sm mb-5">GAIN organization pages are managed by people. First establish your personal GAIN profile; then create or claim the organization you represent.</p>

                {!isAuth ? (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-4">
                      {[
                        ["1", "Create or sign in to your personal account", "Every organization manager starts as a person on GAIN."],
                        ["2", "Set up your personal profile", "Tell us who you are so your organization permissions are connected to one identity."],
                        ["3", "Create or claim your organization", "Then add organization details, team members, jobs, events, or Marketplace services."],
                      ].map(([n, title, desc], index) => (
                        <div key={n} className="flex gap-3 items-start">
                          <div className={`w-7 h-7 rounded-full font-black text-xs flex items-center justify-center shrink-0 ${index === 0 ? "bg-[#bffa30] text-black" : "border border-white/20 text-white/60"}`}>{n}</div>
                          <div><p className="font-bold text-sm">{title}</p><p className="text-xs text-white/40 mt-1">{desc}</p></div>
                        </div>
                      ))}
                    </div>
                    <Button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="w-full bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full font-bold py-3 text-sm">
                      Start With My Personal Account <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                ) : !personalProfileReady ? (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-[#12ccf7]/30 bg-[#12ccf7]/10 p-5">
                      <div className="flex gap-3 items-start">
                        <UserRound className="w-5 h-5 text-[#12ccf7] shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-sm">You’re signed in. One required step remains.</p>
                          <p className="text-xs text-white/50 mt-1">Complete your personal profile before creating or claiming an organization. You do not need to log out and back in.</p>
                        </div>
                      </div>
                    </div>
                    <Button onClick={() => setShowPersonalOnboarding(true)} className="w-full bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full font-bold py-3 text-sm">
                      Set Up My Personal Profile <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 rounded-xl border border-green-400/20 bg-green-400/10 px-4 py-3 mb-4 text-xs text-green-200">
                      <CheckCircle2 className="w-4 h-4" /> Personal profile ready — now add the organization you represent.
                    </div>
                    <div className="flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 mb-5 text-xs text-amber-200">
                      <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>New organizations require <strong className="text-amber-100">GAIN Power admin approval</strong> before appearing in the public directory or marketplace. You'll be able to edit your profile while it's pending review.</span>
                    </div>
                    <form onSubmit={handleOrgSubmit} className="space-y-4">
                      <div>
                        <Label className="text-white/50 text-xs mb-1.5 block">Organization Name *</Label>
                        <input value={orgForm.org_name} onChange={e => setOrgForm({...orgForm, org_name: e.target.value})} required placeholder="e.g. Acme Campaigns" className={INPUT} />
                      </div>
                      <div>
                        <Label className="text-white/50 text-xs mb-1.5 block">Where are you listing? *</Label>
                        <div className="grid grid-cols-2 gap-2 mb-4">
                          <button type="button" onClick={() => { setOrgIntent("marketplace"); setOrgForm({...orgForm, org_type: ""}); }} className={`rounded-xl border p-3 text-left transition-colors ${orgIntent === "marketplace" ? "border-[#12ccf7] bg-[#12ccf7]/10" : "border-white/15 hover:border-white/30"}`}>
                            <p className="font-bold text-sm text-white">Marketplace</p>
                            <p className="text-white/40 text-xs mt-0.5">I sell services to clients — consultants, vendors, firms</p>
                          </button>
                          <button type="button" onClick={() => { setOrgIntent("directory"); setOrgForm({...orgForm, org_type: ""}); }} className={`rounded-xl border p-3 text-left transition-colors ${orgIntent === "directory" ? "border-[#12ccf7] bg-[#12ccf7]/10" : "border-white/15 hover:border-white/30"}`}>
                            <p className="font-bold text-sm text-white">Directory</p>
                            <p className="text-white/40 text-xs mt-0.5">I run an org or cause — nonprofit, campaign, PAC</p>
                          </button>
                        </div>
                        {orgIntent && (
                          <div>
                            <Label className="text-white/50 text-xs mb-1.5 block">Organization Type *</Label>
                            <select value={orgForm.org_type} onChange={e => setOrgForm({...orgForm, org_type: e.target.value})} required className={INPUT + " appearance-none [color-scheme:dark]"}>
                              <option value="" disabled>Select a type...</option>
                              {(orgIntent === "marketplace" ? MARKETPLACE_TYPES : DIRECTORY_TYPES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                              <option value="other">Other Organization</option>
                            </select>
                          </div>
                        )}
                      </div>
                      <div>
                        <Label className="text-white/50 text-xs mb-1.5 block">Website</Label>
                        <input type="url" value={orgForm.website} onChange={e => setOrgForm({...orgForm, website: e.target.value})} placeholder="https://..." className={INPUT} />
                      </div>
                      <div className="flex items-start gap-2 mt-4 mb-2">
                        <input type="checkbox" id="org_nda" required checked={orgForm.agreed_to_nda} onChange={e => setOrgForm({...orgForm, agreed_to_nda: e.target.checked})} className="mt-1" />
                        <Label htmlFor="org_nda" className="text-white/70 text-xs leading-relaxed">
                          I agree to the <a href="/nda" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">Non-Disclosure Agreement (NDA)</a>. I understand that the information and features within this private beta are confidential. *
                        </Label>
                      </div>
                      <div className="flex items-start gap-2 mt-2 mb-2">
                        <input type="checkbox" id="org_coc" required checked={orgForm.agreed_to_code_of_conduct} onChange={e => setOrgForm({...orgForm, agreed_to_code_of_conduct: e.target.checked})} className="mt-1" />
                        <Label htmlFor="org_coc" className="text-white/70 text-xs leading-relaxed">
                          I have read and agree to the <a href="/code-of-conduct" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">Code of Conduct</a>. *
                        </Label>
                      </div>
                      <Button type="submit" disabled={orgSubmitting || !orgIntent || !orgForm.org_type} className="w-full bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full font-bold py-3 text-sm mt-2">
                        {orgSubmitting ? "Creating..." : "Create Organization →"}
                      </Button>
                    </form>
                    <p className="text-[11px] text-white/35 mt-4 leading-relaxed">Already see your organization in the directory? Search for it and use <strong className="text-white/55">Claim &amp; Verify</strong> instead of creating a duplicate.</p>
                  </>
                )}
              </div>
            )}

            {mode === "code" && (
              <div>
                <button onClick={() => setMode("choose")} className="text-white/35 text-xs mb-6 hover:text-white transition-colors">← Back</button>
                <h2 className="text-2xl font-black mb-1">Enter Access Code</h2>
                <p className="text-white/40 text-sm mb-6">Enter the invite or coupon code you received.</p>
                <form onSubmit={handleCodeSubmit} className="space-y-4">
                  <input
                    value={codeInput}
                    onChange={e => setCodeInput(e.target.value.toUpperCase())}
                    placeholder="GAIN2026"
                    className="w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3.5 text-white font-mono text-xl tracking-[0.3em] text-center focus:outline-none focus:border-[#bffa30]/60 placeholder:text-white/20 placeholder:tracking-normal placeholder:font-sans uppercase transition-colors"
                    required
                  />
                  {codeError && <p className="text-red-400 text-xs">{codeError}</p>}
                  <Button type="submit" className="w-full bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full font-bold py-3 text-sm">
                    Verify Code →
                  </Button>
                </form>
              </div>
            )}

            {mode === "apply" && (
              <div>
                <button onClick={() => setMode("choose")} className="text-white/35 text-xs mb-6 hover:text-white transition-colors">← Back</button>
                <h2 className="text-2xl font-black mb-1">Join the Waitlist</h2>
                <p className="text-white/40 text-sm mb-6">We're onboarding in waves. Drop your info and we'll email you when your spot is ready.</p>
                <form onSubmit={handleAppSubmit} className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-white/50 text-xs mb-1.5 block">Full Name *</Label>
                      <input value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} required placeholder="Jane Smith" className={INPUT} />
                    </div>
                    <div>
                      <Label className="text-white/50 text-xs mb-1.5 block">Email *</Label>
                      <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required placeholder="jane@campaign.com" className={INPUT} />
                    </div>
                  </div>
                  <div>
                    <Label className="text-white/50 text-xs mb-1.5 block">Phone Number *</Label>
                    <input type="tel" value={form.phone_number} onChange={e => setForm({...form, phone_number: e.target.value})} required placeholder="(555) 123-4567" className={INPUT} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-white/50 text-xs mb-1.5 block">Current Role</Label>
                      <input value={form.current_role} onChange={e => setForm({...form, current_role: e.target.value})} placeholder="Digital Director" className={INPUT} />
                    </div>
                    <div>
                      <Label className="text-white/50 text-xs mb-1.5 block">Organization</Label>
                      <input value={form.organization} onChange={e => setForm({...form, organization: e.target.value})} placeholder="Campaign or org" className={INPUT} />
                    </div>
                  </div>
                  <div>
                    <Label className="text-white/50 text-xs mb-1.5 block">Which best describes you? *</Label>
                    <select value={form.practitioner_status} onChange={e => setForm({...form, practitioner_status: e.target.value})} required className={INPUT + " appearance-none [color-scheme:dark]"}>
                      <option value="" disabled>Select one...</option>
                      <option value="full_time">Full-time political practitioner / democracy professional</option>
                      <option value="aspiring">Aspiring political practitioner / democracy professional</option>
                      <option value="activist_volunteer">I work outside politics but give my time as an activist or volunteer</option>
                    </select>
                  </div>
                  <div>
                    <Label className="text-white/50 text-xs mb-1.5 block">How do you show up in this space? Select all that apply. *</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {ROLE_OPTIONS.map(([value, label]) => {
                        const active = form.roles.includes(value);
                        return (
                          <button key={value} type="button"
                            onClick={() => setForm({ ...form, roles: active ? form.roles.filter(r => r !== value) : [...form.roles, value] })}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${active ? "bg-[#bffa30] text-black border-[#bffa30]" : "border-white/15 text-white/60 hover:border-white/35"}`}>
                            {label}
                          </button>
                        );
                      })}
                    </div>
                    {form.roles.length === 0 && <p className="text-white/25 text-[11px] mt-1.5">Pick at least one — you can refine these later on your profile.</p>}
                  </div>
                  {form.roles.includes("journalist_press") && (
                    <div className="rounded-xl border border-[#12ccf7]/30 bg-[#12ccf7]/10 p-3.5">
                      <Label className="text-white/70 text-xs mb-1.5 block font-semibold">Press pass request — tell us about your credentials *</Label>
                      <p className="text-white/40 text-[11px] mb-2 leading-relaxed">Journalists are welcome as identified, neutral press. Share your outlet, beat, and a link that verifies your press credentials. Press accounts are labeled and aren't contactable for work.</p>
                      <textarea value={form.press_credentials} onChange={e => setForm({...form, press_credentials: e.target.value})} required rows={2} placeholder="Outlet, beat, and a verifying link..." className={INPUT + " resize-none"} />
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-white/50 text-xs mb-1.5 block">Where do you work? *</Label>
                      <select value={form.geographic_scope} onChange={e => setForm({...form, geographic_scope: e.target.value})} required className={INPUT + " appearance-none [color-scheme:dark]"}>
                        <option value="" disabled>Select scope...</option>
                        <option value="domestic_us">Across the U.S.</option>
                        <option value="specific_states">Specific states</option>
                        <option value="global_international">Globally / internationally</option>
                      </select>
                    </div>
                    {form.geographic_scope === "specific_states" ? (
                      <div>
                        <Label className="text-white/50 text-xs mb-1.5 block">Which states? *</Label>
                        <input value={form.work_states_text} onChange={e => setForm({...form, work_states_text: e.target.value})} required placeholder="e.g. MA, NH, PA" className={INPUT} />
                      </div>
                    ) : <div />}
                  </div>
                  <div>
                    <Label className="text-white/50 text-xs mb-1.5 block">How are you involved in democracy, elections, advocacy, or governing? *</Label>
                    <textarea value={form.democracy_involvement} onChange={e => setForm({...form, democracy_involvement: e.target.value})} required rows={2} placeholder="e.g. I organize local voter registration drives..."
                      className={INPUT + " resize-none"} />
                  </div>
                  <div>
                    <Label className="text-white/50 text-xs mb-1.5 block">Why do you want to join GAIN? *</Label>
                    <textarea value={form.why_join} onChange={e => setForm({...form, why_join: e.target.value})} required rows={3} placeholder="Tell us a bit about yourself and what you're hoping to get from the community..."
                      className={INPUT + " resize-none"} />
                  </div>
                  <div>
                    <Label className="text-white/50 text-xs mb-1.5 block">Verify it's you: LinkedIn, resume, or a page with your name *</Label>
                    <input type="url" value={form.linkedin_url} onChange={e => setForm({...form, linkedin_url: e.target.value})} required placeholder="https://linkedin.com/in/... or your org's staff page" className={INPUT} />
                    <p className="text-white/25 text-[11px] mt-1">A public link where we can confirm who you are — this keeps our community real.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-white/50 text-xs mb-1.5 block">Experience Level *</Label>
                      <select value={form.experience_level} onChange={e => setForm({...form, experience_level: e.target.value})} required className={INPUT + " appearance-none [color-scheme:dark]"}>
                        <option value="" disabled>Select level...</option>
                        <option value="entry">Entry Level</option>
                        <option value="mid">Mid Level</option>
                        <option value="senior">Senior Level</option>
                        <option value="director">Director</option>
                        <option value="executive">Executive</option>
                      </select>
                    </div>
                    <div>
                      <Label className="text-white/50 text-xs mb-1.5 block">Top Skills (comma separated) *</Label>
                      <input value={form.skills_text} onChange={e => setForm({...form, skills_text: e.target.value})} required placeholder="Organizing, Data, etc." className={INPUT} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-white/50 text-xs mb-1.5 block">What do you want to learn? *</Label>
                      <textarea value={form.gain_looking_for} onChange={e => setForm({...form, gain_looking_for: e.target.value})} required rows={2} placeholder="What are you hoping to learn or get?" className={INPUT + " resize-none"} />
                    </div>
                    <div>
                      <Label className="text-white/50 text-xs mb-1.5 block">What can you offer? *</Label>
                      <textarea value={form.gain_offering} onChange={e => setForm({...form, gain_offering: e.target.value})} required rows={2} placeholder="What skills/advice can you offer others?" className={INPUT + " resize-none"} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-white/50 text-xs mb-1.5 block">How did you hear about us?</Label>
                      <input value={form.how_heard} onChange={e => setForm({...form, how_heard: e.target.value})} placeholder="Social media, event..." className={INPUT} />
                    </div>
                    <div>
                      <Label className="text-white/50 text-xs mb-1.5 block">Who invited you to join?</Label>
                      <input value={form.referred_by} onChange={e => setForm({...form, referred_by: e.target.value})} placeholder="Name or email" className={INPUT} />
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-2 mt-4 mb-2">
                    <input type="checkbox" id="nda" required checked={form.agreed_to_nda} onChange={e => setForm({...form, agreed_to_nda: e.target.checked})} className="mt-1" />
                    <Label htmlFor="nda" className="text-white/70 text-xs leading-relaxed">
                      I agree to the <a href="/nda" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">Non-Disclosure Agreement (NDA)</a>. I understand that the information and features within this private beta are confidential and must not be shared. *
                    </Label>
                  </div>
                  <div className="flex items-start gap-2 mt-2 mb-2">
                    <input type="checkbox" id="coc" required checked={form.agreed_to_code_of_conduct} onChange={e => setForm({...form, agreed_to_code_of_conduct: e.target.checked})} className="mt-1" />
                    <Label htmlFor="coc" className="text-white/70 text-xs leading-relaxed">
                      I have read and agree to the <a href="/code-of-conduct" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">Code of Conduct</a>. *
                    </Label>
                  </div>

                  {/* Honeypot field for bots */}
                  <div className="absolute left-[-9999px] top-[-9999px]" aria-hidden="true">
                    <Label>Leave this field empty</Label>
                    <input type="text" tabIndex="-1" value={honeypot} onChange={e => setHoneypot(e.target.value)} autoComplete="off" />
                  </div>

                  <TurnstileWidget onToken={setTsToken} onEnabled={setTsEnabled} />
                  {submitError && <p className="text-red-400 text-xs text-center font-medium mt-2">{submitError}</p>}
                  
                  <Button type="submit" disabled={submitting} className="w-full bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full font-bold py-3 text-sm mt-1">
                    {submitting ? "Submitting…" : "Request Access →"}
                  </Button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Marketing: what's inside + product preview (no forms — conversion happens above) */}
      <WaitlistFeatures />
      <WaitlistPreview />

      {/* Footer */}
      <footer className="bg-black border-t border-white/5 py-10 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png" alt="" className="w-7 h-7 rounded-lg" />
            <span className="text-white/40 text-sm font-semibold">GAIN Power</span>
          </div>
          <p className="text-white/20 text-xs">© 2026 GAIN Power. Private beta. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}