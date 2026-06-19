import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { CheckCircle2, ArrowRight, ArrowLeft, Star, Users, Briefcase, BookOpen, Zap, TrendingUp, Globe, MessageCircle, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const STEPS = ["Your Info", "Your Feedback", "Done"];

const FEATURES = [
  { key: "job_board", icon: Briefcase, label: "Job Board", desc: "Find campaign & advocacy roles" },
  { key: "directory", icon: Globe, label: "Org Directory", desc: "Discover consultants & vendors" },
  { key: "networking", icon: Users, label: "Networking", desc: "Connect with peers & mentors" },
  { key: "training", icon: BookOpen, label: "Training Library", desc: "Courses, playbooks & replays" },
  { key: "events", icon: Zap, label: "Events", desc: "Virtual & in-person gatherings" },
  { key: "career_tools", icon: TrendingUp, label: "Career Tools", desc: "Resume review, salary data, AI agent" },
  { key: "community", icon: MessageCircle, label: "Community Hub", desc: "Discussions, posts & activity feed" },
  { key: "marketplace", icon: Target, label: "Services Marketplace", desc: "Find & hire progressive vendors" },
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
    feature_priorities: [], most_excited: "", biggest_frustration: "", platform_wish: "",
    agreed_to_nda: false,
    agreed_to_code_of_conduct: false
  });

  const toggleFeature = (key) => {
    setForm(f => ({
      ...f,
      feature_priorities: f.feature_priorities.includes(key)
        ? f.feature_priorities.filter(k => k !== key)
        : [...f.feature_priorities, key]
    }));
  };

  const canProceedStep0 = form.full_name && form.email && form.phone_number && form.experience_level;
  const canProceedStep1 = form.most_excited && form.biggest_frustration && form.platform_wish && form.agreed_to_nda && form.agreed_to_code_of_conduct;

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
        <p className="text-[10px] font-black tracking-[0.3em] text-[#bffa30] mb-3">YOU'RE ON THE LIST</p>
        <h2 className="text-3xl font-black text-white mb-3">Thanks for your feedback!</h2>
        <p className="text-white/50 text-sm leading-relaxed mb-8">
          You're on the waitlist and your input will directly shape what we build. We'll email you when your spot is ready.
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

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <Label className="text-white/70 text-sm font-semibold mb-3 block">Which features would you actually use? <span className="text-white/30 font-normal">(select all that apply)</span></Label>
                    <div className="grid grid-cols-2 gap-2">
                      {FEATURES.map(({ key, icon: Icon, label, desc }) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleFeature(key)}
                          className={`text-left p-3 rounded-xl border transition-all ${
                            form.feature_priorities.includes(key) ? RADIO_SELECTED : RADIO_DEFAULT
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-0.5">
                            <Icon className={`w-3.5 h-3.5 ${form.feature_priorities.includes(key) ? "text-[#bffa30]" : "text-white/30"}`} />
                            <span className={`text-xs font-semibold ${form.feature_priorities.includes(key) ? "text-white" : "text-white/50"}`}>{label}</span>
                          </div>
                          <p className="text-[10px] text-white/30 pl-6">{desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label className="text-white/70 text-sm font-semibold mb-1.5 block">What feature or capability excites you MOST about GAIN Power? *</Label>
                    <textarea value={form.most_excited} onChange={e => setForm({...form, most_excited: e.target.value})} rows={2} placeholder="e.g. Finally having a centralized directory of vetted progressive vendors..."
                      className={INPUT + " resize-none"} />
                  </div>

                  <div>
                    <Label className="text-white/70 text-sm font-semibold mb-1.5 block">What's your biggest frustration with existing platforms in this space? *</Label>
                    <textarea value={form.biggest_frustration} onChange={e => setForm({...form, biggest_frustration: e.target.value})} rows={2} placeholder="e.g. Everything is too fragmented, I have to use 5 different tools..."
                      className={INPUT + " resize-none"} />
                  </div>

                  <div>
                    <Label className="text-white/70 text-sm font-semibold mb-1.5 block">If you could wave a magic wand, what's one thing this platform would do for you? *</Label>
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