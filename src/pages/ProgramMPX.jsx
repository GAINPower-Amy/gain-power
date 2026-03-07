import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowRight, CheckCircle, Users, Shield, Heart, TrendingUp, Building2, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";

const FORM_URL = "https://forms.zohopublic.com/crmuser436/form/MPXReferralPage/formperma/clT8cng823O5bF4S4rAwbryg8OV9htnrKGpRE8vot0c";

function openForm() {
  const width = 700;
  const height = 648;
  const left = (screen.width - width) / 2;
  const top = (screen.height - height) / 2;
  window.open(FORM_URL, null, `width=${width},height=${height},left=${left},top=${top},toolbar=0,location=0,status=1,scrollbars=1,resizable=1`);
}

export default function ProgramMPX() {
  return (
    <div className="bg-white">

      {/* ── HERO ── */}
      <section className="relative bg-black text-white overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[400px] rounded-full bg-[#12ccf7] blur-[200px] opacity-10 pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-20 md:py-28 relative">
          <div className="inline-flex items-center gap-2 bg-[#12ccf7]/15 text-[#12ccf7] text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-8">
            GAIN Power × MPX Partnership
          </div>
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight leading-[0.92] mb-6">
            Stronger Employers.<br />
            Stronger Campaigns.<br />
            <span className="text-[#12ccf7]">Stronger Democracy.</span>
          </h1>
          <p className="text-white/60 text-base md:text-lg leading-relaxed max-w-2xl mb-10">
            GAIN Power has partnered with Management Personnel Xchange (MPX) to help campaigns and progressive organizations offer payroll, benefits, and HR support designed specifically for political work. When organizations can hire and retain stronger teams, they compete better — and our democracy is stronger for it.
          </p>
          <div className="flex flex-wrap gap-4">
            <button onClick={openForm}>
              <Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-8 py-6 text-sm font-bold uppercase tracking-wider">
                Schedule a Consultation
              </Button>
            </button>
            <a href="https://mpxprofessional.com/" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 rounded-full px-8 py-6 text-sm font-bold uppercase tracking-wider">
                Visit MPX <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* ── THE CHALLENGE ── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 md:py-20">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-3">The Challenge</p>
        <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-6">The reality of political work</h2>
        <p className="text-black/60 text-base leading-relaxed max-w-2xl mb-10">
          Campaigns and progressive organizations are built to win elections and advance policy. But they face real operational challenges that affect their ability to compete.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: Building2, label: "Payroll complexity", desc: "Multi-state rules, compliance, and administration drain time and resources." },
            { icon: Heart, label: "Healthcare access", desc: "Staff lose benefits between roles — a leading reason talent leaves the field." },
            { icon: Shield, label: "HR compliance", desc: "Employment law for campaigns is complex, high-risk, and often misunderstood." },
            { icon: Briefcase, label: "Employment gaps", desc: "Campaigns end. Talented professionals leave the movement when continuity breaks." },
            { icon: Users, label: "Retention challenges", desc: "Without competitive packages, orgs struggle to recruit and keep top talent." },
            { icon: TrendingUp, label: "Long-term capacity", desc: "The movement loses institutional knowledge every cycle. We can change that." },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="border border-black/8 rounded-2xl p-6 hover:border-black/20 transition-colors">
              <Icon className="w-5 h-5 text-[#12ccf7] mb-3" />
              <p className="font-bold text-sm mb-1">{label}</p>
              <p className="text-black/50 text-xs leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── THE OPPORTUNITY ── */}
      <section className="bg-black text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 md:py-20">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#12ccf7] mb-3">The Opportunity</p>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-6">When employers are stronger, campaigns win more</h2>
          <div className="grid md:grid-cols-2 gap-8 items-start">
            <p className="text-white/60 leading-relaxed">
              When organizations offer strong employment infrastructure, the entire movement benefits. Professionals stay in the field. Knowledge carries forward. Teams are more competitive. Elections are won.
            </p>
            <div className="space-y-3">
              {[
                "Attract stronger candidates for open roles",
                "Reduce burnout and turnover between cycles",
                "Retain institutional knowledge and experience",
                "Build professional credibility as an employer",
                "Win more consistently with stable, experienced teams",
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <CheckCircle className="w-4 h-4 text-[#12ccf7] mt-0.5 shrink-0" />
                  <p className="text-white/70 text-sm">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── THE PARTNERSHIP ── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 md:py-20">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-3">The Partnership</p>
        <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-4">GAIN Power × MPX</h2>
        <p className="text-black/60 leading-relaxed max-w-2xl mb-10">
          Originally founded in 2004 as Democratic GAIN and reincorporated in 2020 as GAIN Power, our mission has evolved from job placement to strengthening the professional ecosystem behind democracy work. Our partnership with MPX expands that mission.
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          {/* For Employers */}
          <div className="bg-black text-white rounded-2xl p-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#12ccf7] mb-4">For Employers</p>
            <h3 className="text-xl font-black uppercase mb-2">Campaigns, PACs & Advocacy Orgs</h3>
            <p className="text-white/50 text-sm leading-relaxed mb-6">
              Through MPX, organizations can access professional employment services purpose-built for political work.
            </p>
            <div className="space-y-3">
              {[
                "W-2 payroll processing",
                "Healthcare benefits",
                "Employment compliance & administration",
                "Multi-state employment support",
                "HR infrastructure designed for campaigns",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle className="w-4 h-4 text-[#12ccf7] shrink-0" />
                  <p className="text-white/70 text-sm">{item}</p>
                </div>
              ))}
            </div>
          </div>

          {/* For Professionals */}
          <div className="border-2 border-black rounded-2xl p-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40 mb-4">For Professionals</p>
            <h3 className="text-xl font-black uppercase mb-2">Democracy Workers & Operatives</h3>
            <p className="text-black/50 text-sm leading-relaxed mb-6">
              Maintain benefits between roles and carry them into your next campaign or organization.
            </p>
            <div className="space-y-3">
              {[
                "Benefits portability across roles",
                "Employment continuity between cycles",
                "MPX Professional Index Fund health care bridge",
                "Financial stability between campaigns",
                "Build a sustainable career in democracy work",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle className="w-4 h-4 text-black shrink-0" />
                  <p className="text-black/70 text-sm">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── QUOTES ── */}
      <section className="bg-[#12ccf7]/8 border-y border-[#12ccf7]/20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
          <div className="grid md:grid-cols-2 gap-10">
            <blockquote>
              <p className="text-lg font-semibold leading-relaxed mb-4">
                "Campaigns and advocacy organizations exist to elect leaders and advance policy. But they also need to be strong employers. When organizations can hire and retain talented professionals with competitive benefits and stable employment practices, they are more effective — and our democracy is stronger for it."
              </p>
              <footer className="text-sm text-black/50">
                <strong className="text-black">Amy Pritchard</strong> — Founder & CEO, GAIN Power
              </footer>
            </blockquote>
            <blockquote>
              <p className="text-lg font-semibold leading-relaxed mb-4">
                "Political work shouldn't require people to gamble with their healthcare or financial stability. MPX was built for the realities of campaign and movement life — so employers can offer professional compensation packages and teams can keep benefits as roles change."
              </p>
              <footer className="text-sm text-black/50">
                <strong className="text-black">Joe Lestingi</strong> — President & Founder, MPX
              </footer>
            </blockquote>
          </div>
        </div>
      </section>

      {/* ── WHY THIS MATTERS ── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16 md:py-20 text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-3">Why This Matters</p>
        <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-tight mb-6">
          Invest in the people<br />doing the work.
        </h2>
        <p className="text-black/60 leading-relaxed max-w-2xl mx-auto mb-4">
          We invest heavily in messaging, data, and strategy. We must also invest in the people doing the work.
        </p>
        <div className="flex flex-col items-center gap-1 text-black/50 text-sm mt-8">
          <p>When we <strong className="text-black">stabilize careers</strong>, we strengthen campaigns.</p>
          <p className="text-[#12ccf7]">↓</p>
          <p>When we <strong className="text-black">strengthen campaigns</strong>, we win more elections.</p>
          <p className="text-[#12ccf7]">↓</p>
          <p>When we <strong className="text-black">win</strong>, we advance progressive policy and protect democracy.</p>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="bg-black text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 md:py-20 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/30 mb-2">Ready to build a stronger team?</p>
            <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white leading-tight">
              Schedule a<br /><span className="text-[#12ccf7]">Consultation.</span>
            </h2>
            <p className="mt-4 text-white/40 text-sm max-w-sm leading-relaxed">
              Connect with MPX to learn how payroll, benefits, and HR infrastructure can help your organization hire stronger and compete better.
            </p>
          </div>
          <div className="flex flex-col gap-3 shrink-0">
            <button onClick={openForm}>
              <Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-8 py-6 text-sm font-bold uppercase tracking-wider w-full">
                Get Started with MPX
              </Button>
            </button>
            <a href="https://mpxprofessional.com/" target="_blank" rel="noopener noreferrer" className="text-center text-white/40 text-xs hover:text-white/70 transition-colors">
              Visit mpxprofessional.com →
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}