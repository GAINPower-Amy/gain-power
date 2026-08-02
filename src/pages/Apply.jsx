import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { CheckCircle2, Key, ArrowRight, Users, Briefcase, BookOpen, Zap, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const PERKS = [
  { icon: Users, label: "People Directory", desc: "Find and connect with thousands of pro-democracy professionals" },
  { icon: Briefcase, label: "Jobs Board", desc: "Exclusive political jobs and campaign opportunities" },
  { icon: BookOpen, label: "Training Library", desc: "Curated resources to build your political skill set" },
  { icon: Zap, label: "GAIN Exchange", desc: "Offer mentorship or find collaborators in your field" },
];

const INPUT = "w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#bffa30]/60 placeholder:text-white/25 transition-colors";

export default function Apply() {
  const urlParams = new URLSearchParams(window.location.search);
  const refCode = urlParams.get("ref") || "";
  const intentParam = urlParams.get("intent");

  const [mode, setMode] = useState(intentParam || "choose"); // choose | code | apply | org
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [codeSuccess, setCodeSuccess] = useState(false);
  const [form, setForm] = useState({ full_name: "", email: "", phone_number: "", current_role: "", organization: "", democracy_involvement: "", why_join: "", how_heard: "", referred_by: refCode, linkedin_url: "", experience_level: "", skills_text: "", gain_looking_for: "", gain_offering: "", agreed_to_nda: false });
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [fastTrack, setFastTrack] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // New Org States
  const [orgForm, setOrgForm] = useState({ org_name: "", org_type: "", website: "", agreed_to_nda: false });
  const [orgSubmitting, setOrgSubmitting] = useState(false);

  const [user, setUser] = useState(null);
  const [isAuth, setIsAuth] = useState(false);

  React.useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      setIsAuth(auth);
      if (auth) setUser(await base44.auth.me());
    })();
  }, []);

  const handleCodeSubmit = async (e) => {
    e.preventDefault();
    setCodeError("");
    const code = codeInput.trim().toUpperCase();
    const results = await base44.entities.AccessCode.filter({ code, is_active: true });
    if (!results.length) { setCodeError("That code isn't valid or has been deactivated."); return; }
    const ac = results[0];
    if (ac.max_uses && ac.used_count >= ac.max_uses) { setCodeError("This code has reached its maximum uses."); return; }
    await base44.entities.AccessCode.update(ac.id, { used_count: (ac.used_count || 0) + 1 });
    localStorage.setItem("gainpower_bypass_code", code);
    setCodeSuccess(true);
  };

  const handleAppSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    try {
        const res = await base44.functions.invoke("submitAccessApplication", { form, honeypot });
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
      base44.auth.redirectToLogin(window.location.href.split('?')[0] + "?intent=org");
      return;
    }
    setOrgSubmitting(true);
    try {
      if (orgForm.website) {
        const existingUrl = await base44.entities.Organization.filter({ website: orgForm.website });
        if (existingUrl.length > 0) {
          alert("An organization with this website already exists.");
          setOrgSubmitting(false);
          return;
        }
      }

      const existingName = await base44.entities.Organization.filter({ org_name: orgForm.org_name });
      if (existingName.length > 0) {
        alert("An organization with this name already exists.");
        setOrgSubmitting(false);
        return;
      }

      const newOrg = await base44.entities.Organization.create({
        ...orgForm,
        contact_email: user.email,
        status: "pending_approval", // requires admin review before going public
      });
      await base44.entities.OrgMembership.create({
        org_id: newOrg.id,
        user_email: user.email,
        org_role: "owner"
      });
      localStorage.setItem("gainpower_bypass_code", "ORG-FAST-TRACK");
      window.location.href = "/OrgDashboard"; // full redirect to refresh auth/layout states
    } catch (err) {
      console.error(err);
      alert("Failed to create organization.");
    } finally {
      setOrgSubmitting(false);
    }
  };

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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 flex flex-col lg:flex-row gap-16 items-center min-h-screen">

        {/* Left: hero / value props */}
        <div className="flex-1 lg:max-w-lg">
          <div className="flex items-center gap-2 mb-10">
            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png" alt="GAIN Power" className="w-8 h-8 rounded-lg" />
            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/c0540f4fb_WhiteOfficial2023GAINPowerLogowide2500x500px.png" alt="GAIN Power" className="h-5 w-auto" />
          </div>

          <p className="text-[10px] font-black tracking-[0.35em] text-[#bffa30] mb-4">PRIVATE BETA · LIMITED ACCESS</p>
          <h1 className="text-4xl sm:text-5xl font-black leading-[1.05] mb-5">
            The network<br />built for<br /><span className="text-[#bffa30]">democracy pros.</span>
          </h1>
          <p className="text-white/55 text-base leading-relaxed mb-10 max-w-sm">
            GAIN Power connects progressive campaign staff, organizers, vendors, and advocates — one community to find opportunities, share knowledge, and build the movement.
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
                <button onClick={() => setMode("choose")} className="text-white/35 text-xs mb-6 hover:text-white transition-colors">← Back</button>
                <h2 className="text-2xl font-black mb-1">Create Organization</h2>
                <p className="text-white/40 text-sm mb-6">Set up your profile in seconds so you can start posting jobs and finding talent.</p>
                <form onSubmit={handleOrgSubmit} className="space-y-4">
                  <div>
                    <Label className="text-white/50 text-xs mb-1.5 block">Organization Name *</Label>
                    <input value={orgForm.org_name} onChange={e => setOrgForm({...orgForm, org_name: e.target.value})} required placeholder="e.g. Acme Campaigns" className={INPUT} />
                  </div>
                  <div>
                    <Label className="text-white/50 text-xs mb-1.5 block">Organization Type *</Label>
                    <select value={orgForm.org_type} onChange={e => setOrgForm({...orgForm, org_type: e.target.value})} required className={INPUT + " appearance-none"}>
                      <option value="" disabled>Select a type...</option>
                      <option value="political_consulting">Political Consulting Firm</option>
                      <option value="tech_data_vendor">Tech / Data Vendor</option>
                      <option value="creative_media_vendor">Creative / Media Vendor</option>
                      <option value="legal_compliance_accounting">Legal / Compliance / Accounting</option>
                      <option value="fundraising_vendor">Fundraising Vendor</option>
                      <option value="field_organizing_vendor">Field / Organizing Vendor</option>
                      <option value="training_coaching">Training / Coaching</option>
                      <option value="nonprofit_advocacy">Nonprofit / Advocacy Organization</option>
                      <option value="party_committee">Party Committee</option>
                      <option value="pac_super_pac">PAC / Super PAC</option>
                      <option value="voter_education_registration">Voter Education &amp; Registration</option>
                      <option value="labor_union">Labor Union</option>
                      <option value="candidate_campaign">Candidate Campaign</option>
                      <option value="ballot_measure">Ballot Measure</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <Label className="text-white/50 text-xs mb-1.5 block">Website</Label>
                    <input type="url" value={orgForm.website} onChange={e => setOrgForm({...orgForm, website: e.target.value})} placeholder="https://..." className={INPUT} />
                  </div>
                  
                  <div className="flex items-start gap-2 mt-4 mb-2">
                    <input type="checkbox" id="org_nda" required checked={orgForm.agreed_to_nda} onChange={e => setOrgForm({...orgForm, agreed_to_nda: e.target.checked})} className="mt-1" />
                    <Label htmlFor="org_nda" className="text-white/70 text-xs leading-relaxed">
                      I agree to the <a href="#" className="underline hover:text-white">Non-Disclosure Agreement (NDA)</a>. I understand that the information and features within this private beta are confidential. *
                    </Label>
                  </div>
                  <Button type="submit" disabled={orgSubmitting} className="w-full bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full font-bold py-3 text-sm mt-2">
                    {orgSubmitting ? "Creating..." : isAuth ? "Create Organization →" : "Sign In to Create →"}
                  </Button>
                </form>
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
                    <Label className="text-white/50 text-xs mb-1.5 block">LinkedIn URL or Resume Link *</Label>
                    <input type="url" value={form.linkedin_url} onChange={e => setForm({...form, linkedin_url: e.target.value})} required placeholder="https://linkedin.com/in/..." className={INPUT} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-white/50 text-xs mb-1.5 block">Experience Level *</Label>
                      <select value={form.experience_level} onChange={e => setForm({...form, experience_level: e.target.value})} required className={INPUT + " appearance-none"}>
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
                      I agree to the <a href="#" className="underline hover:text-white">Non-Disclosure Agreement (NDA)</a>. I understand that the information and features within this private beta are confidential and must not be shared. *
                    </Label>
                  </div>

                  {/* Honeypot field for bots */}
                  <div className="absolute left-[-9999px] top-[-9999px]" aria-hidden="true">
                    <Label>Leave this field empty</Label>
                    <input type="text" tabIndex="-1" value={honeypot} onChange={e => setHoneypot(e.target.value)} autoComplete="off" />
                  </div>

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
    </div>
  );
}