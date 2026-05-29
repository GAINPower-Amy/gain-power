import React from "react";
import PageMeta from "@/components/shared/PageMeta";
import { ArrowRight, Zap, Target, Users, Shield, BookOpen, Mic, Briefcase, Mail, Building2, Globe, Heart, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function FunderPlan() {
  return (
    <div className="min-h-screen bg-[#F8F8FA] text-black">
      <PageMeta title="Power Up | GAIN Power 2026 Funder Plan" />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..900&family=Geist+Mono:wght@400;600;700&display=swap');
        .font-bricolage { font-family: 'Bricolage Grotesque', sans-serif; }
        .font-geist { font-family: 'Geist Mono', monospace; }
        .bg-cyber { background-image: radial-gradient(circle at top right, rgba(18, 204, 247, 0.15), transparent 50%), radial-gradient(circle at bottom left, rgba(235, 0, 176, 0.15), transparent 50%); }
        .text-gradient { background: linear-gradient(to right, #12CCF7, #48F1D0); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
      `}</style>

      {/* 1. COVER SECTION */}
      <section className="bg-black text-white pt-32 pb-24 px-6 relative overflow-hidden bg-cyber border-b-[12px] border-[#EB00B0]">
        <div className="max-w-5xl mx-auto relative z-10 text-center">
          <div className="inline-block bg-[#BFFA30] text-black font-geist font-bold px-4 py-1.5 rounded-full text-sm tracking-wider uppercase mb-8">
            Confidential Funder Briefing
          </div>
          <h1 className="font-bricolage text-7xl md:text-9xl font-black uppercase tracking-tighter leading-none mb-6">
            Power <span className="text-[#12CCF7]">Up</span>
          </h1>
          <p className="font-geist text-2xl md:text-4xl text-[#BFFA30] font-bold mb-8">
            The $1.2M 2026 Pre-Election Build Ask
          </p>
          <p className="text-xl md:text-2xl text-white/80 max-w-3xl mx-auto leading-relaxed font-light">
            We are building the ultimate digital infrastructure for the progressive movement. Support the infrastructure that powers democracy before the 2026 midterms.
          </p>
        </div>
      </section>

      {/* 2. COUNTDOWN BAR */}
      <div className="bg-[#BFFA30] text-black font-geist font-bold text-center py-5 uppercase tracking-[0.2em] text-sm md:text-lg">
        ⏳ Six Months. One Shot. Build It Now.
      </div>

      {/* 3. PROOF STATS */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-10 rounded-3xl border border-black/5 shadow-xl shadow-black/5 text-center transform hover:-translate-y-2 transition-transform duration-300">
            <Users className="w-12 h-12 text-[#144FD9] mx-auto mb-6" />
            <div className="font-bricolage text-6xl font-black text-black mb-2">100k+</div>
            <div className="font-geist text-sm text-black/50 uppercase tracking-widest font-bold">Progressive Professionals</div>
          </div>
          <div className="bg-white p-10 rounded-3xl border border-black/5 shadow-xl shadow-black/5 text-center transform hover:-translate-y-2 transition-transform duration-300">
            <Building2 className="w-12 h-12 text-[#EB00B0] mx-auto mb-6" />
            <div className="font-bricolage text-6xl font-black text-black mb-2">5,000+</div>
            <div className="font-geist text-sm text-black/50 uppercase tracking-widest font-bold">Organizations &amp; Employers</div>
          </div>
          <div className="bg-white p-10 rounded-3xl border border-black/5 shadow-xl shadow-black/5 text-center transform hover:-translate-y-2 transition-transform duration-300">
            <Zap className="w-12 h-12 text-[#12CCF7] mx-auto mb-6" />
            <div className="font-bricolage text-6xl font-black text-black mb-2">$5M+</div>
            <div className="font-geist text-sm text-black/50 uppercase tracking-widest font-bold">In Economic Value Driven</div>
          </div>
        </div>
      </section>

      {/* 4. THE CASE */}
      <section className="px-6 pb-20">
        <div className="max-w-5xl mx-auto bg-black text-white rounded-[3rem] p-12 md:p-20 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#144FD9] rounded-full blur-[120px] opacity-40 mix-blend-screen -z-0"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#EB00B0] rounded-full blur-[120px] opacity-20 mix-blend-screen -z-0"></div>
          
          <div className="relative z-10">
            <h2 className="font-bricolage text-5xl md:text-6xl font-black uppercase mb-8 leading-tight">
              The Case for <span className="text-[#BFFA30]">Investment</span>
            </h2>
            <div className="space-y-6 text-lg md:text-xl text-white/80 font-light leading-relaxed">
              <p>
                The progressive movement is outgunned in technical recruitment and talent infrastructure. While the right coordinates behind closed doors, our talent is scattered across disjointed platforms, outdated job boards, and inefficient networks.
              </p>
              <p>
                <strong>GAIN Power is the solution.</strong> We are the LinkedIn for the progressive ecosystem. An all-in-one platform for hiring, networking, procurement, and training. 
              </p>
              <p>
                To secure our democracy in 2026, campaigns and non-profits need immediate access to vetted, diverse, and skilled professionals. This $1.2M bridge round ensures the platform reaches full scale and stability before the critical midterms.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. ROADMAP */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-bricolage text-5xl font-black uppercase text-black mb-4">2026 Execution <span className="text-[#144FD9]">Roadmap</span></h2>
          <p className="font-geist text-black/50 uppercase tracking-widest font-bold">Milestones for Scale</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { q: "Q1", title: "Infrastructure & AI", desc: "Deploying AI-driven resume reviews and candidate matching for faster hiring.", color: "border-[#12CCF7]", bg: "bg-[#12CCF7]/10", text: "text-[#12CCF7]" },
            { q: "Q2", title: "ATS Rollout", desc: "Launch GAIN ATS licensing for campaigns to manage candidate pipelines securely.", color: "border-[#BFFA30]", bg: "bg-[#BFFA30]/20", text: "text-[#8EC800]" },
            { q: "Q3", title: "Ecosystem Expansion", desc: "Scale the Directory and Democracy University for nationwide reach.", color: "border-[#EB00B0]", bg: "bg-[#EB00B0]/10", text: "text-[#EB00B0]" },
            { q: "Q4", title: "Midterm Deployment", desc: "Full capacity operations supporting peak election hiring and vendor procurement.", color: "border-[#144FD9]", bg: "bg-[#144FD9]/10", text: "text-[#144FD9]" }
          ].map((item, i) => (
            <div key={i} className={`bg-white rounded-3xl p-8 border-t-8 shadow-lg ${item.color}`}>
              <div className={`font-bricolage text-4xl font-black mb-4 ${item.text}`}>{item.q}</div>
              <h3 className="font-bold text-xl mb-3">{item.title}</h3>
              <p className="text-black/60 leading-relaxed text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. RETURNS GRID */}
      <section className="py-24 bg-white px-6 border-y border-black/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-bricolage text-5xl font-black uppercase text-black mb-4">Projected <span className="text-[#EB00B0]">Returns</span></h2>
            <p className="font-geist text-black/50 uppercase tracking-widest font-bold">Path to Sustainability (Next 18 Months)</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { title: "Career Center", val: "$600K+", icon: Briefcase, color: "text-[#144FD9]" },
              { title: "GAIN ATS Licensing", val: "$500K+", icon: Target, color: "text-[#EB00B0]" },
              { title: "Foundation Grants", val: "$400K+", icon: Heart, color: "text-[#12CCF7]" },
              { title: "Premium Membership", val: "$200K+", icon: Shield, color: "text-[#BFFA30]" },
              { title: "Democracy University", val: "$150K+", icon: BookOpen, color: "text-[#48F1D0]" },
              { title: "Directory + Podcast", val: "$120K+", icon: Mic, color: "text-[#144FD9]" }
            ].map((r, i) => (
              <div key={i} className="bg-[#F8F8FA] p-8 rounded-3xl border border-black/5 flex flex-col justify-between hover:bg-black hover:text-white transition-colors group">
                <div>
                  <r.icon className={`w-8 h-8 mb-6 ${r.color} group-hover:text-[#BFFA30]`} />
                  <h3 className="font-bold text-lg mb-2">{r.title}</h3>
                </div>
                <div className="font-bricolage text-4xl font-black group-hover:text-[#12CCF7] mt-4">{r.val}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. ENTITY STRUCTURE */}
      <section className="py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-bricolage text-5xl font-black uppercase text-black mb-4">Entity <span className="text-[#12CCF7]">Structure</span></h2>
          <p className="font-geist text-black/50 uppercase tracking-widest font-bold">Dual-Engine Approach</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-black text-white p-12 rounded-[2.5rem] border-[8px] border-[#144FD9]">
            <h3 className="font-bricolage text-4xl font-black uppercase mb-2">GAIN Power LLC</h3>
            <p className="font-geist text-[#12CCF7] mb-8 uppercase tracking-widest text-sm font-bold">For-Profit Engine</p>
            <ul className="space-y-4 font-light text-lg text-white/80">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-6 h-6 text-[#BFFA30] shrink-0" /> Powers partisan campaigns and C4s.</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-6 h-6 text-[#BFFA30] shrink-0" /> Drives marketplace and ATS licensing revenue.</li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-6 h-6 text-[#BFFA30] shrink-0" /> Fast, agile tech development.</li>
            </ul>
          </div>
          <div className="bg-white text-black p-12 rounded-[2.5rem] border-[8px] border-[#EB00B0] shadow-xl">
            <h3 className="font-bricolage text-4xl font-black uppercase mb-2">Global GAIN C3</h3>
            <p className="font-geist text-[#EB00B0] mb-8 uppercase tracking-widest text-sm font-bold">Non-Profit Foundation</p>
            <ul className="space-y-4 font-medium text-lg text-black/70">
              <li className="flex items-start gap-3"><Globe className="w-6 h-6 text-[#144FD9] shrink-0" /> Non-partisan, 501(c)(3) educational mission.</li>
              <li className="flex items-start gap-3"><Globe className="w-6 h-6 text-[#144FD9] shrink-0" /> Eligible for tax-deductible foundation grants.</li>
              <li className="flex items-start gap-3"><Globe className="w-6 h-6 text-[#144FD9] shrink-0" /> Houses Democracy University &amp; scholarships.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 8. VISION TEASER */}
      <section className="py-24 px-6 bg-black text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-cyber opacity-30"></div>
        <div className="max-w-4xl mx-auto relative z-10">
          <p className="font-geist text-[#48F1D0] font-bold tracking-[0.3em] uppercase text-sm mb-6">Looking Ahead</p>
          <h2 className="font-bricolage text-5xl md:text-7xl font-black uppercase leading-tight mb-8">
            The <span className="text-gradient">$20M Capital Campaign</span>
          </h2>
          <p className="text-xl text-white/70 font-light leading-relaxed">
            This $1.2M is just the bridge. Once we secure the midterms, we look towards 2028 with a $20M vision to permanently alter the progressive infrastructure landscape, creating an insurmountable technological advantage.
          </p>
        </div>
      </section>

      {/* 9. CTA & HOW TO GIVE */}
      <section className="py-24 px-6 max-w-4xl mx-auto text-center">
        <div className="bg-[#BFFA30] p-12 md:p-16 rounded-[3rem] shadow-2xl relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="font-bricolage text-5xl md:text-6xl font-black text-black uppercase leading-none mb-6">
              Ready to <br/>Build This?
            </h2>
            <p className="font-geist text-lg text-black/70 font-bold uppercase tracking-widest mb-10">
              Six months. One shot. Build it now.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href="https://secure.actblue.com/donate/global-gain" target="_blank" rel="noopener noreferrer">
                <Button className="bg-[#144FD9] hover:bg-black text-white rounded-full px-8 py-6 text-lg font-bold w-full sm:w-auto h-auto transition-all shadow-xl">
                  Donate via ActBlue <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </a>
              <a href="mailto:amy@gainiverse.com">
                <Button variant="outline" className="bg-white border-2 border-black text-black hover:bg-black hover:text-white rounded-full px-8 py-6 text-lg font-bold w-full sm:w-auto h-auto transition-all">
                  <Mail className="w-5 h-5 mr-2" /> Email Amy
                </Button>
              </a>
            </div>
            <p className="mt-8 text-sm text-black/60 font-medium">
              Questions? Reach out to <a href="mailto:amy@gainiverse.com" className="underline font-bold text-black hover:text-[#144FD9]">amy@gainiverse.com</a> to discuss larger commitments or strategic partnerships.
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER OVERRIDE FOR THIS PAGE */}
      <footer className="bg-black py-8 text-center border-t border-white/10">
        <p className="font-geist text-white/30 text-xs uppercase tracking-widest">
          © {new Date().getFullYear()} GAIN Power LLC &amp; Global GAIN C3. Confidential.
        </p>
      </footer>
    </div>
  );
}