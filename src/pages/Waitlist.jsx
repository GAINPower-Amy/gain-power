import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { CheckCircle2, ArrowRight, ArrowLeft, Star, Users, Briefcase, BookOpen, Zap, TrendingUp, Globe, MessageCircle, Target, GraduationCap, Award, Megaphone, Building2, Calendar, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const STEPS = ["Your Info", "Your Feedback", "Done"];

const FEATURES = [
  { key: "job_board", icon: Briefcase, label: "Job Board", desc: "Find campaign & advocacy roles" },
  { key: "directory", icon: Globe, label: "Org Directory", desc: "Discover consultants & vendors" },
  { key: "networking", icon: Users, label: "Networking", desc: "Connect with peers & mentors" },
  { key: "training", icon: BookOpen, label: "Training Library", desc: "Courses, playbooks & replays" },
  { key: "events", icon: Calendar, label: "Events", desc: "Virtual & in-person gatherings" },
  { key: "career_tools", icon: TrendingUp, label: "Career Tools", desc: "Resume review, salary data, AI agent" },
  { key: "community", icon: MessageCircle, label: "Community Hub", desc: "Discussions, posts & activity feed" },
  { key: "marketplace", icon: Target, label: "Services Marketplace", desc: "Find & hire progressive vendors" },
  { key: "certifications", icon: Award, label: "Certifications", desc: "Earn recognized credentials" },
  { key: "org_marketing", icon: Megaphone, label: "Marketing Orgs", desc: "Promote your organization" },
];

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
                <h2 className="text-2xl font-black mb-1">Shape the platform</h2>
                <p className="text-white/40 text-sm mb-6">Your honest feedback determines what we build first.</p>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* --- Professional Development Priorities --- */}
                  <div>
                    <Label className="text-white/70 text-sm font-semibold mb-2 block">
                      <Lightbulb className="w-3.5 h-3.5 inline mr-1.5 text-[#bffa30]" />
                      What matters most for your professional growth? <span className="text-white/30 font-normal">(select all that apply)</span>
                    </Label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { key: "finding_jobs", label: "Finding Jobs", icon: Briefcase },
                        { key: "career_advancement", label: "Career Advancement", icon: TrendingUp },
                        { key: "skills_training", label: "Skills Training", icon: BookOpen },
                        { key: "certifications", label: "Certifications", icon: Award },
                        { key: "networking_mentors", label: "Networking & Mentors", icon: Users },
                        { key: "events_conferences", label: "Events & Conferences", icon: Calendar },
                        { key: "thought_leadership", label: "Thought Leadership", icon: Megaphone },
                        { key: "building_team", label: "Building My Team", icon: Building2 },
                        { key: "marketing_org", label: "Marketing My Org", icon: Globe },
                        { key: "learning_development", label: "Learning & Development", icon: GraduationCap },
                      ].map(({ key, label, icon: Icon }) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleArray("pro_dev_interests", key)}
                          className={`text-left px-3 py-2.5 rounded-lg border text-xs transition-all ${
                            form.pro_dev_interests.includes(key) ? RADIO_SELECTED : RADIO_DEFAULT
                          }`}
                        >
                          <Icon className={`w-3 h-3 inline mr-1.5 ${form.pro_dev_interests.includes(key) ? "text-[#bffa30]" : "text-white/30"}`} />
                          <span className={form.pro_dev_interests.includes(key) ? "text-white font-semibold" : "text-white/50"}>{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* --- Job Search --- */}
                  <div>
                    <Label className="text-white/70 text-sm font-semibold mb-2 block">Are you actively looking for a new job or opportunity?</Label>
                    <div className="flex gap-2">
                      {["yes_active", "yes_casual", "not_looking", "hiring"].map(val => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => setForm({...form, job_search_active: form.job_search_active === val ? "" : val})}
                          className={`flex-1 px-3 py-2 rounded-lg border text-xs font-medium transition-all ${
                            form.job_search_active === val ? RADIO_SELECTED + " text-white" : `${RADIO_DEFAULT} text-white/50`
                          }`}
                        >
                          {{ yes_active: "Yes, actively", yes_casual: "Casually browsing", not_looking: "Not looking", hiring: "I'm hiring!" }[val]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* --- Training Interests --- */}
                  <div>
                    <Label className="text-white/70 text-sm font-semibold mb-2 block">What training topics interest you? <span className="text-white/30 font-normal">(select all that apply)</span></Label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        "Campaign Management", "Digital Advertising", "Fundraising", "Field Organizing",
                        "Data & Analytics", "Communications & PR", "Policy & Research", "Leadership & Management",
                        "Coalition Building", "Voter Contact Tech"
                      ].map(topic => (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => toggleArray("training_interests", topic)}
                          className={`text-left px-3 py-2 rounded-lg border text-xs transition-all ${
                            form.training_interests.includes(topic) ? RADIO_SELECTED + " text-white font-semibold" : `${RADIO_DEFAULT} text-white/50`
                          }`}
                        >{topic}</button>
                      ))}
                    </div>
                  </div>

                  {/* --- Certification Interests --- */}
                  <div>
                    <Label className="text-white/70 text-sm font-semibold mb-2 block">Would you be interested in earning certifications?</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Digital Campaigning Cert", "Fundraising Cert", "Field Organizing Cert",
                        "Data Analytics Cert", "Leadership Cert", "Not interested in certs"
                      ].map(cert => (
                        <button
                          key={cert}
                          type="button"
                          onClick={() => toggleArray("cert_interests", cert)}
                          className={`px-3 py-2 rounded-lg border text-xs transition-all ${
                            form.cert_interests.includes(cert) ? RADIO_SELECTED + " text-white font-semibold" : `${RADIO_DEFAULT} text-white/50`
                          }`}
                        >{cert}</button>
                      ))}
                    </div>
                  </div>

                  {/* --- Event Types --- */}
                  <div>
                    <Label className="text-white/70 text-sm font-semibold mb-2 block">What types of events would you attend?</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Virtual workshops", "In-person meetups", "Happy hours / socials",
                        "Panels & talks", "Career fairs", "Hackathons", "Conferences"
                      ].map(ev => (
                        <button
                          key={ev}
                          type="button"
                          onClick={() => toggleArray("event_types", ev)}
                          className={`px-3 py-2 rounded-lg border text-xs transition-all ${
                            form.event_types.includes(ev) ? RADIO_SELECTED + " text-white font-semibold" : `${RADIO_DEFAULT} text-white/50`
                          }`}
                        >{ev}</button>
                      ))}
                    </div>
                  </div>

                  {/* --- Networking Goals --- */}
                  <div>
                    <Label className="text-white/70 text-sm font-semibold mb-2 block">What are your networking goals? <span className="text-white/30 font-normal">(select all that apply)</span></Label>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Find a mentor", "Be a mentor", "Find collaborators", "Meet peers in my field",
                        "Connect with orgs/vendors", "Find clients or gigs", "Build my reputation"
                      ].map(goal => (
                        <button
                          key={goal}
                          type="button"
                          onClick={() => toggleArray("networking_goals", goal)}
                          className={`px-3 py-2 rounded-lg border text-xs transition-all ${
                            form.networking_goals.includes(goal) ? RADIO_SELECTED + " text-white font-semibold" : `${RADIO_DEFAULT} text-white/50`
                          }`}
                        >{goal}</button>
                      ))}
                    </div>
                  </div>

                  {/* --- Org Marketing Needs --- */}
                  <div>
                    <Label className="text-white/70 text-sm font-semibold mb-2 block">If you run an organization, what marketing or visibility support do you need?</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        "Hiring / job postings", "Vendor discovery", "Brand visibility",
                        "Thought leadership content", "Client referrals", "Sponsorship opportunities",
                        "I don't run an org"
                      ].map(need => (
                        <button
                          key={need}
                          type="button"
                          onClick={() => toggleArray("org_marketing_needs", need)}
                          className={`px-3 py-2 rounded-lg border text-xs transition-all ${
                            form.org_marketing_needs.includes(need) ? RADIO_SELECTED + " text-white font-semibold" : `${RADIO_DEFAULT} text-white/50`
                          }`}
                        >{need}</button>
                      ))}
                    </div>
                  </div>

                  {/* --- Features --- */}
                  <div>
                    <Label className="text-white/70 text-sm font-semibold mb-2 block">Which features would you actually use? <span className="text-white/30 font-normal">(select all that apply)</span></Label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {FEATURES.map(({ key, icon: Icon, label, desc }) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleArray("feature_priorities", key)}
                          className={`text-left p-2.5 rounded-xl border transition-all ${
                            form.feature_priorities.includes(key) ? RADIO_SELECTED : RADIO_DEFAULT
                          }`}
                        >
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <Icon className={`w-3 h-3 ${form.feature_priorities.includes(key) ? "text-[#bffa30]" : "text-white/30"}`} />
                            <span className={`text-xs font-semibold ${form.feature_priorities.includes(key) ? "text-white" : "text-white/50"}`}>{label}</span>
                          </div>
                          <p className="text-[10px] text-white/30 pl-4.5">{desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* --- Open-Ended --- */}
                  <div>
                    <Label className="text-white/70 text-sm font-semibold mb-1.5 block">What capability excites you MOST about GAIN Power? *</Label>
                    <textarea value={form.most_excited} onChange={e => setForm({...form, most_excited: e.target.value})} rows={2} placeholder="e.g. Finally having a centralized directory of vetted progressive vendors..."
                      className={INPUT + " resize-none"} />
                  </div>

                  <div>
                    <Label className="text-white/70 text-sm font-semibold mb-1.5 block">What's your biggest frustration with existing platforms in this space? *</Label>
                    <textarea value={form.biggest_frustration} onChange={e => setForm({...form, biggest_frustration: e.target.value})} rows={2} placeholder="e.g. Everything is too fragmented, I have to use 5 different tools..."
                      className={INPUT + " resize-none"} />
                  </div>

                  <div>
                    <Label className="text-white/70 text-sm font-semibold mb-1.5 block">If you could wave a magic wand — what's one thing this platform would do for you?</Label>
                    <textarea value={form.platform_wish} onChange={e => setForm({...form, platform_wish: e.target.value})} rows={2} placeholder="e.g. Automatically match me with campaign jobs that fit my skills..."
                      className={INPUT + " resize-none"} />
                  </div>

                  <div>
                    <Label className="text-white/70 text-sm font-semibold mb-1.5 block">What skills or knowledge can you offer to other members?</Label>
                    <textarea value={form.gain_offering} onChange={e => setForm({...form, gain_offering: e.target.value})} rows={2} placeholder="e.g. I've run digital ads for 3 Senate races and can mentor others..."
                      className={INPUT + " resize-none"} />
                  </div>

                  <div className="flex items-start gap-2">
                    <input type="checkbox" id="nda" required checked={form.agreed_to_nda} onChange={e => setForm({...form, agreed_to_nda: e.target.checked})} className="mt-1 shrink-0" />
                    <Label htmlFor="nda" className="text-white/70 text-xs leading-relaxed">
                      I agree to the <span className="text-white font-semibold">Non-Disclosure Agreement (NDA)</span>. I understand this is a private beta and the information within is confidential. *
                    </Label>
                  </div>

                  <div className="flex items-start gap-2">
                    <input type="checkbox" id="coc" required checked={form.agreed_to_code_of_conduct} onChange={e => setForm({...form, agreed_to_code_of_conduct: e.target.checked})} className="mt-1 shrink-0" />
                    <Label htmlFor="coc" className="text-white/70 text-xs leading-relaxed">
                      I agree to the <span className="text-white font-semibold">Code of Conduct</span>. I will treat all members with respect, contribute to a harassment-free environment, and uphold the values of the progressive community. *
                    </Label>
                  </div>

                  {submitError && <p className="text-red-400 text-xs text-center font-medium">{submitError}</p>}

                  <Button type="submit" disabled={submitting || !canProceedStep1} className="w-full bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full font-bold py-3 text-sm disabled:opacity-30">
                    {submitting ? "Submitting…" : "Join the Waitlist →"}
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