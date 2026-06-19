import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { CheckCircle2, ArrowRight, ArrowLeft, Star, Users, Briefcase, BookOpen, TrendingUp, GraduationCap, Award, Megaphone, Building2, Calendar, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const STEPS = ["Your Info", "Your Feedback", "Done"];

const INPUT = "w-full bg-white/5 border border-white/15 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#bffa30]/60 placeholder:text-white/25 transition-colors";
const RADIO_SELECTED = "border-[#bffa30] bg-[#bffa30]/10";
const RADIO_DEFAULT = "border-white/10 hover:border-white/25";

export default function Waitlist() {
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [form, setForm] = useState({
    full_name: "", email: "", phone_number: "", current_role: "", organization: "",
    experience_level: "", linkedin_url: "", democracy_involvement: "", how_heard: "",
    why_join: "", gain_looking_for: "", gain_offering: "", skills_text: "",
    feature_priorities: [],
    // Professional development survey
    pro_dev_interests: [],
    job_search_active: "", training_interests: [], cert_interests: [],
    event_types: [], networking_goals: [], org_marketing_needs: [],
    most_excited: "", biggest_frustration: "", platform_wish: "",
    agreed_to_nda: false,
    agreed_to_code_of_conduct: false
  });

  const toggleArray = (field, key) => {
    setForm(f => ({
      ...f,
      [field]: f[field].includes(key)
        ? f[field].filter(k => k !== key)
        : [...f[field], key]
    }));
  };

  const canProceedStep0 = form.full_name && form.email && form.phone_number && form.experience_level;
  const canProceedStep1 = form.most_excited && form.biggest_frustration;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await base44.functions.invoke("submitAccessApplication", {
        form: {
          ...form,
          why_join: [
            form.why_join,
            `Top Features: ${form.feature_priorities.join(", ")}`,
            `Pro Dev Interests: ${form.pro_dev_interests.join(", ")}`,
            `Job Search: ${form.job_search_active}`,
            `Training Interests: ${form.training_interests.join(", ")}`,
            `Cert Interests: ${form.cert_interests.join(", ")}`,
            `Event Types: ${form.event_types.join(", ")}`,
            `Networking Goals: ${form.networking_goals.join(", ")}`,
            `Org Marketing Needs: ${form.org_marketing_needs.join(", ")}`,
            `Most Excited: ${form.most_excited}`,
            `Frustration: ${form.biggest_frustration}`,
            `Wish: ${form.platform_wish}`
          ].filter(Boolean).join(" | ")
        },
        honeypot: ""
      });
      if (res.data?.status === "approved") {
        setStep(2);
      } else {
        setStep(2);
      }
    } catch (err) {
      setSubmitError("Something went wrong. Please try again.");
    }
    setSubmitting(false);
  };

  if (step === 2) return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-full bg-[#bffa30]/10 flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 className="w-8 h-8 text-[#bffa30]" />
        </div>
        <p className="text-[10px] font-black tracking-[0.3em] text-[#bffa30] mb-3">APPLICATION SUBMITTED</p>
        <h2 className="text-3xl font-black text-white mb-3">Thanks for applying!</h2>
        <p className="text-white/50 text-sm leading-relaxed mb-8">
          Your application is under review. Our team will verify your NDA and Code of Conduct agreements before granting access. You'll hear from us via email.
        </p>
        <p className="text-white/25 text-xs">In the meantime, keep doing the work that matters.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 flex flex-col lg:flex-row gap-16 items-start min-h-screen">

        {/* Left: Hero */}
        <div className="flex-1 lg:max-w-lg lg:sticky lg:top-24">
          <div className="flex items-center gap-2 mb-10">
            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png" alt="GAIN Power" className="w-8 h-8 rounded-lg" />
            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/c0540f4fb_WhiteOfficial2023GAINPowerLogowide2500x500px.png" alt="GAIN Power" className="h-5 w-auto" />
          </div>

          <p className="text-[10px] font-black tracking-[0.35em] text-[#bffa30] mb-4">COMING SOON · JOIN THE WAITLIST</p>
          <h1 className="text-4xl sm:text-5xl font-black leading-[1.05] mb-5">
            Help shape the<br />future of<br /><span className="text-[#bffa30]">progressive tech.</span>
          </h1>
          <p className="text-white/55 text-base leading-relaxed mb-10 max-w-sm">
            We're building the platform the movement deserves — and we want your input. Join the waitlist, share what matters to you, and be among the first to get access.
          </p>

          {/* Progress Steps */}
          <div className="flex items-center gap-3 mb-8">
            {STEPS.map((label, i) => (
              <React.Fragment key={label}>
                <div className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    i < step ? "bg-[#bffa30] text-black" :
                    i === step ? "bg-white text-black" :
                    "bg-white/10 text-white/30"
                  }`}>
                    {i < step ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                  </div>
                  <span className={`text-xs font-semibold hidden sm:inline ${
                    i <= step ? "text-white/70" : "text-white/20"
                  }`}>{label}</span>
                </div>
                {i < STEPS.length - 1 && <div className="h-px w-6 bg-white/10" />}
              </React.Fragment>
            ))}
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Star className="w-4 h-4 text-[#bffa30] mt-0.5 shrink-0" />
              <p className="text-sm text-white/40">Your survey responses directly influence what we build and when.</p>
            </div>
            <div className="flex items-start gap-3">
              <Star className="w-4 h-4 text-[#bffa30] mt-0.5 shrink-0" />
              <p className="text-sm text-white/40">Early access to the platform before public launch.</p>
            </div>
          </div>
        </div>

        {/* Right: Form */}
        <div className="w-full lg:w-[480px] shrink-0">
          <div className="bg-white/[0.04] border border-white/10 rounded-3xl p-8">

            {step === 0 && (
              <div>
                <h2 className="text-2xl font-black mb-1">Tell us about you</h2>
                <p className="text-white/40 text-sm mb-6">Basic info so we know who's joining the movement.</p>

                <div className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-white/50 text-xs mb-1.5 block">Full Name *</Label>
                      <input value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} placeholder="Jane Smith" className={INPUT} />
                    </div>
                    <div>
                      <Label className="text-white/50 text-xs mb-1.5 block">Email *</Label>
                      <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="jane@campaign.com" className={INPUT} />
                    </div>
                  </div>

                  <div>
                    <Label className="text-white/50 text-xs mb-1.5 block">Phone Number *</Label>
                    <input type="tel" value={form.phone_number} onChange={e => setForm({...form, phone_number: e.target.value})} placeholder="(555) 123-4567" className={INPUT} />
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
                    <Label className="text-white/50 text-xs mb-1.5 block">Experience Level *</Label>
                    <select value={form.experience_level} onChange={e => setForm({...form, experience_level: e.target.value})} className={INPUT + " appearance-none"}>
                      <option value="" disabled>Select level...</option>
                      <option value="entry">Entry Level</option>
                      <option value="mid">Mid Level</option>
                      <option value="senior">Senior Level</option>
                      <option value="director">Director</option>
                      <option value="executive">Executive</option>
                    </select>
                  </div>

                  <div>
                    <Label className="text-white/50 text-xs mb-1.5 block">LinkedIn URL</Label>
                    <input type="url" value={form.linkedin_url} onChange={e => setForm({...form, linkedin_url: e.target.value})} placeholder="https://linkedin.com/in/..." className={INPUT} />
                  </div>

                  <div>
                    <Label className="text-white/50 text-xs mb-1.5 block">How did you hear about GAIN Power?</Label>
                    <input value={form.how_heard} onChange={e => setForm({...form, how_heard: e.target.value})} placeholder="Social media, friend, event..." className={INPUT} />
                  </div>

                  <div>
                    <Label className="text-white/50 text-xs mb-1.5 block">How are you involved in democracy or advocacy? *</Label>
                    <textarea value={form.democracy_involvement} onChange={e => setForm({...form, democracy_involvement: e.target.value})} rows={2} placeholder="e.g. I organize voter registration drives in my community..."
                      className={INPUT + " resize-none"} />
                  </div>

                  <Button
                    onClick={() => setStep(1)}
                    disabled={!canProceedStep0}
                    className="w-full bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full font-bold py-3 text-sm disabled:opacity-30"
                  >
                    Next: Share Feedback <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <button onClick={() => setStep(0)} className="text-white/35 text-xs mb-6 hover:text-white transition-colors flex items-center gap-1">
                  <ArrowLeft className="w-3 h-3" /> Back
                </button>
                <h2 className="text-2xl font-black mb-1">Help us build what you need</h2>
                <p className="text-white/40 text-sm mb-6">This survey tells us what to prioritize before launch. Be honest — there are no wrong answers.</p>

                <form onSubmit={handleSubmit} className="space-y-7">

                  {/* 1. Professional Development Priorities */}
                  <div>
                    <Label className="text-white/75 text-sm font-bold mb-3 block">
                      <Lightbulb className="w-4 h-4 inline mr-2 text-[#bffa30]" />
                      What matters most for your career right now?
                    </Label>
                    <p className="text-white/30 text-xs mb-3">Pick the areas you care about most.</p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { key: "finding_jobs", label: "Finding a job", icon: Briefcase },
                        { key: "hiring_talent", label: "Hiring talent", icon: Users },
                        { key: "career_growth", label: "Career growth & promotions", icon: TrendingUp },
                        { key: "skills_training", label: "Learning new skills", icon: BookOpen },
                        { key: "certifications", label: "Earning certifications", icon: Award },
                        { key: "networking", label: "Building my network", icon: Users },
                        { key: "mentorship", label: "Finding mentors or being one", icon: GraduationCap },
                        { key: "events", label: "Attending events & conferences", icon: Calendar },
                        { key: "thought_leadership", label: "Publishing & thought leadership", icon: Megaphone },
                        { key: "marketing_org", label: "Marketing my organization", icon: Building2 },
                      ].map(({ key, label, icon: Icon }) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleArray("pro_dev_interests", key)}
                          className={`flex items-center gap-2 px-3 py-3 rounded-lg border text-left transition-all ${
                            form.pro_dev_interests.includes(key) ? RADIO_SELECTED : RADIO_DEFAULT
                          }`}
                        >
                          <Icon className={`w-3.5 h-3.5 shrink-0 ${form.pro_dev_interests.includes(key) ? "text-[#bffa30]" : "text-white/30"}`} />
                          <span className={`text-xs ${form.pro_dev_interests.includes(key) ? "text-white font-semibold" : "text-white/55"}`}>{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. Jobs */}
                  <div>
                    <Label className="text-white/75 text-sm font-bold mb-3 block">
                      <Briefcase className="w-4 h-4 inline mr-2 text-[#bffa30]" />
                      Jobs &amp; hiring
                    </Label>
                    <p className="text-white/30 text-xs mb-3">What's your current situation?</p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { key: "yes_active", label: "I'm actively job searching" },
                        { key: "yes_casual", label: "I'm casually browsing" },
                        { key: "not_looking", label: "I'm not looking right now" },
                        { key: "hiring", label: "I'm hiring for my team/org" },
                      ].map(({ key, label }) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setForm({...form, job_search_active: form.job_search_active === key ? "" : key})}
                          className={`px-3 py-3 rounded-lg border text-xs text-left transition-all ${
                            form.job_search_active === key ? RADIO_SELECTED + " text-white font-semibold" : `${RADIO_DEFAULT} text-white/55`
                          }`}
                        >{label}</button>
                      ))}
                    </div>
                  </div>

                  {/* 3. Training & Certifications */}
                  <div>
                    <Label className="text-white/75 text-sm font-bold mb-3 block">
                      <BookOpen className="w-4 h-4 inline mr-2 text-[#bffa30]" />
                      Training &amp; certifications
                    </Label>
                    <p className="text-white/30 text-xs mb-3">What would you actually invest time in?</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        "Campaign Management", "Digital Ads & Paid Media", "Fundraising & Development",
                        "Field & Community Organizing", "Data, Analytics & Polling", "Communications & Media Relations",
                        "Policy, Research & Writing", "Leadership & Management", "Coalition & Partnership Building",
                        "AI & Emerging Tech for Politics", "Voter Contact & GOTV Tech"
                      ].map(topic => (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => toggleArray("training_interests", topic)}
                          className={`px-3 py-2.5 rounded-lg border text-xs text-left transition-all ${
                            form.training_interests.includes(topic) ? RADIO_SELECTED + " text-white font-semibold" : `${RADIO_DEFAULT} text-white/55`
                          }`}
                        >{topic}</button>
                      ))}
                    </div>
                    <p className="text-white/30 text-xs mt-3 mb-2">Would you want certifications for any of these?</p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Digital Campaigning", "Fundraising", "Field Organizing",
                        "Data Analytics", "Leadership & Management", "Not interested in certifications"
                      ].map(cert => (
                        <button
                          key={cert}
                          type="button"
                          onClick={() => toggleArray("cert_interests", cert)}
                          className={`px-3 py-2 rounded-lg border text-xs transition-all ${
                            form.cert_interests.includes(cert) ? RADIO_SELECTED + " text-white font-semibold" : `${RADIO_DEFAULT} text-white/55`
                          }`}
                        >{cert}</button>
                      ))}
                    </div>
                  </div>

                  {/* 4. Events & Networking */}
                  <div>
                    <Label className="text-white/75 text-sm font-bold mb-3 block">
                      <Calendar className="w-4 h-4 inline mr-2 text-[#bffa30]" />
                      Events &amp; networking
                    </Label>
                    <p className="text-white/30 text-xs mb-3">What kind of events would you show up for?</p>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {[
                        "Virtual workshops & trainings", "In-person local meetups", "Happy hours & social mixers",
                        "Expert panels & talks", "Career & job fairs", "Hackathons & sprints", "Annual conference"
                      ].map(ev => (
                        <button
                          key={ev}
                          type="button"
                          onClick={() => toggleArray("event_types", ev)}
                          className={`px-3 py-2 rounded-lg border text-xs transition-all ${
                            form.event_types.includes(ev) ? RADIO_SELECTED + " text-white font-semibold" : `${RADIO_DEFAULT} text-white/55`
                          }`}
                        >{ev}</button>
                      ))}
                    </div>
                    <p className="text-white/30 text-xs mb-2">What do you want from networking here?</p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Find a mentor", "Be a mentor to others", "Find collaborators & co-founders",
                        "Meet peers in my field", "Connect with organizations & vendors",
                        "Find consulting clients or gigs", "Build my professional reputation"
                      ].map(goal => (
                        <button
                          key={goal}
                          type="button"
                          onClick={() => toggleArray("networking_goals", goal)}
                          className={`px-3 py-2 rounded-lg border text-xs transition-all ${
                            form.networking_goals.includes(goal) ? RADIO_SELECTED + " text-white font-semibold" : `${RADIO_DEFAULT} text-white/55`
                          }`}
                        >{goal}</button>
                      ))}
                    </div>
                  </div>

                  {/* 5. Organization Marketing */}
                  <div>
                    <Label className="text-white/75 text-sm font-bold mb-3 block">
                      <Building2 className="w-4 h-4 inline mr-2 text-[#bffa30]" />
                      Marketing your organization
                    </Label>
                    <p className="text-white/30 text-xs mb-3">If you run or work for an org, what visibility do you need?</p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Post job openings to attract talent", "Get listed in the vendor/consultant directory",
                        "Increase brand awareness & visibility", "Publish thought leadership & case studies",
                        "Get client referrals & inbound leads", "Sponsor events or content",
                        "Find vendors & service providers", "I don't run or represent an organization"
                      ].map(need => (
                        <button
                          key={need}
                          type="button"
                          onClick={() => toggleArray("org_marketing_needs", need)}
                          className={`px-3 py-2 rounded-lg border text-xs transition-all ${
                            form.org_marketing_needs.includes(need) ? RADIO_SELECTED + " text-white font-semibold" : `${RADIO_DEFAULT} text-white/55`
                          }`}
                        >{need}</button>
                      ))}
                    </div>
                  </div>

                  {/* 6. Open-ended */}
                  <div className="pt-2 border-t border-white/5">
                    <Label className="text-white/75 text-sm font-bold mb-1.5 block">What excites you MOST about a platform like GAIN Power? *</Label>
                    <textarea value={form.most_excited} onChange={e => setForm({...form, most_excited: e.target.value})} rows={2}
                      placeholder="e.g. A single place to find progressive jobs, vendors, and community — instead of five different tools..."
                      className={INPUT + " resize-none"} />
                  </div>

                  <div>
                    <Label className="text-white/75 text-sm font-bold mb-1.5 block">What's missing from the tools you use today? *</Label>
                    <textarea value={form.biggest_frustration} onChange={e => setForm({...form, biggest_frustration: e.target.value})} rows={2}
                      placeholder="e.g. I can't find qualified diverse vendors, or job boards don't filter by values alignment..."
                      className={INPUT + " resize-none"} />
                  </div>

                  <div>
                    <Label className="text-white/75 text-sm font-bold mb-1.5 block">Anything else you want us to know?</Label>
                    <textarea value={form.platform_wish} onChange={e => setForm({...form, platform_wish: e.target.value})} rows={2}
                      placeholder="Feature ideas, questions, feedback — whatever's on your mind."
                      className={INPUT + " resize-none"} />
                  </div>

                  <div>
                    <Label className="text-white/75 text-sm font-bold mb-1.5 block">What can you contribute to this community?</Label>
                    <textarea value={form.gain_offering} onChange={e => setForm({...form, gain_offering: e.target.value})} rows={2}
                      placeholder="e.g. I've run digital programs for 3 Senate races and can mentor junior staffers..."
                      className={INPUT + " resize-none"} />
                  </div>

                  <div className="space-y-3 pt-2">
                    <div className="flex items-start gap-2.5">
                      <input type="checkbox" id="nda" required checked={form.agreed_to_nda} onChange={e => setForm({...form, agreed_to_nda: e.target.checked})} className="mt-0.5 shrink-0 accent-[#bffa30]" />
                      <Label htmlFor="nda" className="text-white/60 text-xs leading-relaxed cursor-pointer">
                        I agree to the <span className="text-white font-semibold">Non-Disclosure Agreement</span>. I understand GAIN Power is a private beta and the information shared is confidential. *
                      </Label>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <input type="checkbox" id="coc" required checked={form.agreed_to_code_of_conduct} onChange={e => setForm({...form, agreed_to_code_of_conduct: e.target.checked})} className="mt-0.5 shrink-0 accent-[#bffa30]" />
                      <Label htmlFor="coc" className="text-white/60 text-xs leading-relaxed cursor-pointer">
                        I agree to the <span className="text-white font-semibold">Code of Conduct</span>. I'll treat all members with respect and help build a harassment-free, inclusive community. *
                      </Label>
                    </div>
                  </div>

                  {submitError && <p className="text-red-400 text-xs text-center font-medium">{submitError}</p>}

                  <Button type="submit" disabled={submitting || !canProceedStep1} className="w-full bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full font-bold py-3.5 text-sm disabled:opacity-30">
                    {submitting ? "Submitting…" : "Submit & Join the Waitlist"}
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