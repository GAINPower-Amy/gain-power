import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Users, Briefcase, Mail, CheckCircle2, Target, Zap, Building2, Shield, DollarSign, Monitor } from "lucide-react";
import PageMeta from "@/components/shared/PageMeta";

export default function Deck() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const electionDate = new Date("November 3, 2026 00:00:00 EST");
      const difference = electionDate - new Date();
      
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60)
        });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-[#12ccf7] selection:text-black pb-32">
      <PageMeta title="GAIN Power Funder Plan 2026" />
      
      {/* Countdown Bar */}
      <div className="sticky top-[64px] z-40 bg-[#12ccf7] text-black py-2 px-4 flex flex-wrap justify-center items-center gap-x-6 gap-y-2 text-sm font-bold uppercase tracking-wider border-b border-black">
        <div className="flex items-center gap-2">
          <span className="opacity-70 text-xs">Days to Midterms</span>
          <span className="text-xl">{timeLeft.days}</span>
        </div>
        <div className="w-1 h-1 rounded-full bg-black/30 hidden sm:block" />
        <div className="flex items-center gap-2 hidden sm:flex">
          <span className="opacity-70 text-xs">Hours</span>
          <span className="text-xl">{timeLeft.hours}</span>
        </div>
        <div className="w-1 h-1 rounded-full bg-black/30 hidden sm:block" />
        <div className="flex items-center gap-2 hidden sm:flex">
          <span className="opacity-70 text-xs">Minutes</span>
          <span className="text-xl">{timeLeft.minutes}</span>
        </div>
        <div className="w-1 h-1 rounded-full bg-black/30" />
        <div className="flex items-center gap-2">
          <span className="opacity-70 text-xs">Election Day · Nov 3, 2026</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 pt-24 space-y-32">
        
        {/* Cover */}
        <section className="space-y-12">
          <div className="flex justify-between items-start text-sm uppercase tracking-widest text-white/50 font-semibold">
            <div><span className="text-white">GAIN</span> Power</div>
            <div className="text-right">Confidential<br/>May 2026</div>
          </div>
          
          <div className="space-y-8">
            <div className="inline-block px-3 py-1 bg-white/10 rounded-full text-xs font-bold uppercase tracking-widest text-[#bffa30]">
              Power Up Plan · Go Time
            </div>
            
            <h1 className="text-6xl md:text-8xl font-black leading-[0.9] tracking-tighter">
              Power the<br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#12ccf7] to-[#eb00b0]">People Who</span><br/>
              Power<br/>
              <span className="text-[#bffa30]">Democracy.</span>
            </h1>
            
            <p className="text-xl md:text-2xl leading-relaxed text-white/80 max-w-3xl">
              GAIN Power is the career and talent infrastructure for the progressive ecosystem — <strong className="text-white font-bold">100,000 professionals, 6,000 employer organizations, the largest progressive talent platform in America.</strong> We're built lean and serving the whole movement. With six months to the midterms and the 2028 presidential cycle starting the day after, it's time to properly resource what we've built.
            </p>

            <div className="pt-4 text-sm font-mono text-white/40 tracking-wider">
              GAIN Power activates leadership · GAIN Voters activates organizers · Global GAIN activates power
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-3xl p-8 md:p-12 mt-12 flex flex-col md:flex-row items-center gap-8 md:gap-16">
            <div className="shrink-0 text-center md:text-left">
              <div className="text-sm uppercase tracking-widest text-white/50 font-bold mb-2">Immediate Ask · 12-Month Build</div>
              <div className="text-6xl md:text-7xl font-black text-[#00bf63] tracking-tighter">$1.2M</div>
            </div>
            <div className="text-lg text-white/70 leading-relaxed border-l-0 md:border-l-2 border-white/10 md:pl-12">
              <span className="text-white font-bold">Platform. Team. C3 infrastructure.</span><br/>
              Deployable now. Deliverables locked. This investment changes the trajectory of talent in our ecosystem.
            </div>
          </div>
        </section>

        {/* The Case */}
        <section className="space-y-12">
          <div>
            <div className="text-[#eb00b0] font-bold uppercase tracking-widest text-sm mb-4">Why Now</div>
            <h2 className="text-4xl md:text-6xl font-black leading-tight tracking-tighter">
              Every problem<br/>on our side is a<br/><span className="text-[#12ccf7]">talent problem.</span>
            </h2>
          </div>

          <div className="bg-gradient-to-br from-slate-900 to-black border border-white/10 rounded-3xl p-8 md:p-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 text-9xl text-white/5 font-black leading-none pointer-events-none">!</div>
            <div className="relative z-10 space-y-8">
              <h3 className="text-2xl font-bold leading-tight">
                Republicans built <em className="text-[#bffa30] not-italic">permanent infrastructure.</em><br/>
                We rebuild from scratch every cycle. GAIN Power ends that.
              </h3>
              
              <div className="grid md:grid-cols-2 gap-8 text-white/70 leading-relaxed">
                <div className="space-y-4">
                  <p>"We need better messaging." <strong className="text-white">Talent problem.</strong><br/>
                  "We need to fix our digital strategy." <strong className="text-white">Talent problem.</strong><br/>
                  "We need better organizers." <strong className="text-white">Talent problem.</strong></p>
                </div>
                <div className="space-y-4">
                  <p>Republicans invest 4× more in talent development. They built Turning Point USA, PragerU, and the Leadership Institute. They staff up between cycles, retain experience, and build institutional knowledge. We start from scratch every two years.</p>
                </div>
              </div>
              <p className="text-lg text-white font-medium border-t border-white/10 pt-8">
                Since 2020, GAIN Power has quietly become the connective tissue for democracy's workforce — on a shoestring. <span className="text-[#12ccf7]">The demand has always outrun our capacity. This investment changes that.</span>
              </p>
            </div>
          </div>
        </section>

        {/* Proof */}
        <section className="space-y-12">
          <div>
            <div className="text-[#12ccf7] font-bold uppercase tracking-widest text-sm mb-4">What We've Built</div>
            <h2 className="text-4xl md:text-5xl font-black leading-tight tracking-tighter">
              100,000 users. <span className="text-[#bffa30]">6,000 employers.</span><br/>The movement's career infrastructure.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { num: "100K+", label: "Community Members", desc: "The largest progressive talent network in the country. All 50 states.", color: "text-[#12ccf7]" },
              { num: "6,000+", label: "Employer Organizations", desc: "Campaigns, unions, PACs, parties, nonprofits — every corner of the ecosystem.", color: "text-[#eb00b0]" },
              { num: "79K+", label: "Newsletter Subscribers", desc: "Daily distribution across Google Groups, newsletter, and Substack. The movement's inbox.", color: "text-[#bffa30]" },
              { num: "50K+", label: "Daily Job Seekers", desc: "Jobs That Are Left — longest-running progressive job board. Up to 5,000 jobs posted annually.", color: "text-[#12ccf7]" },
              { num: "6 yrs", label: "Building the Bench", desc: "Since 2020. Largely through passion and a small team. The infrastructure was there before the funding.", color: "text-[#eb00b0]" },
              { num: "6 mo.", label: "To the Midterms", desc: "Peak demand is now. The 2028 presidential surge starts November 4. We serve both windows.", color: "text-[#bffa30]" }
            ].map((stat, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors">
                <div className={`text-4xl font-black tracking-tighter mb-2 ${stat.color}`}>{stat.num}</div>
                <div className="font-bold text-white mb-2">{stat.label}</div>
                <div className="text-sm text-white/60 leading-relaxed">{stat.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Investment Details */}
        <section className="space-y-12">
          <div>
            <div className="text-[#00bf63] font-bold uppercase tracking-widest text-sm mb-4">Track 1 — Immediate Ask</div>
            <h2 className="text-4xl md:text-5xl font-black leading-tight tracking-tighter">
              Five investments. One $1.2M build.
            </h2>
          </div>

          <div className="space-y-6">
            {[
              { num: "01", title: "Platform Rebuild", cost: "$300K", entity: "LLC", time: "Begins now · live Aug '26", desc: "gainpower.org, Career Center, and job board rebuilt as a single integrated system. RFP underway. Protects existing revenue through migration. Enables the ATS, membership, and directory revenue streams.", icon: Monitor },
              { num: "02", title: "Core Team Hires", cost: "$390K", entity: "LLC + C3", time: "Hiring now", desc: "Career Services Manager, Development Director, and Democracy University Coordinator. The people who activate everything else. Without them, the platform serves itself.", icon: Users },
              { num: "03", title: "Global GAIN — C3 Activation", cost: "$185K", entity: "C3", time: "Launching now", desc: "Legal setup, grant writer contracted, first foundation proposals in development. The C3 unlocks tax-deductible giving, foundation grants, and the Democracy University program — all currently untapped.", icon: Shield },
              { num: "04", title: "Peak-Cycle Programming", cost: "$200K", entity: "LLC + C3", time: "Q3 · Sept '26", desc: "Four virtual career fairs, Democracy Directory 2.0 launch, individual membership program, Powerful Podcast launch. Revenue-generating. Timed to peak election cycle demand.", icon: Calendar },
              { num: "05", title: "GAIN ATS — Beta Development", cost: "$125K", entity: "LLC", time: "Beta Q4 · Launch Dec '26", desc: "Purpose-built ATS for progressive organizations. Pilot with partner orgs Q4 2026. Cross-org talent discovery feature. Full commercial launch December 2026.", icon: Briefcase }
            ].map((item, i) => (
              <div key={i} className="group bg-white/5 border border-white/10 hover:border-white/30 rounded-2xl p-6 md:p-8 transition-all flex flex-col md:flex-row gap-6 md:gap-8">
                <div className="shrink-0 flex items-center justify-center w-16 h-16 rounded-xl bg-white/10 text-white font-black text-2xl group-hover:bg-[#12ccf7] group-hover:text-black transition-colors">
                  {item.num}
                </div>
                <div className="flex-grow space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h3 className="text-xl font-bold">{item.title}</h3>
                    <div className="flex gap-3 text-xs font-bold uppercase tracking-wider">
                      <span className="text-[#00bf63]">{item.cost}</span>
                      <span className="text-white/40 px-2 border-l border-white/20">{item.time}</span>
                      <span className="bg-white/10 px-2 py-0.5 rounded text-white/60">{item.entity}</span>
                    </div>
                  </div>
                  <p className="text-white/60 leading-relaxed text-sm">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
            
            <div className="bg-[#bffa30] text-black rounded-2xl p-8 flex justify-between items-center">
              <span className="text-xl font-bold uppercase tracking-widest">Total Immediate Ask</span>
              <span className="text-5xl font-black tracking-tighter">$1.2M</span>
            </div>
          </div>
        </section>

        {/* ROI / Revenue */}
        <section className="space-y-12">
          <div>
            <div className="text-[#bffa30] font-bold uppercase tracking-widest text-sm mb-4">Financial Structure</div>
            <h2 className="text-4xl md:text-5xl font-black leading-tight tracking-tighter">
              Three entities. One mission.
            </h2>
            <p className="text-lg text-white/60 mt-4 max-w-2xl">
              Three allied, legally separate organizations targeting full sustainability by the 2028 cycle. No longer dependent on any single funder or grant cycle.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 space-y-6">
              <div className="inline-block px-3 py-1 bg-[#12ccf7]/20 text-[#12ccf7] rounded-full text-xs font-bold uppercase tracking-widest">
                LLC · Earned Revenue
              </div>
              <h3 className="text-2xl font-bold">GAIN Power LLC</h3>
              <ul className="space-y-3 text-white/70 text-sm">
                <li className="flex gap-3"><CheckCircle2 className="w-5 h-5 text-[#12ccf7] shrink-0" /> Career Center premium tiers &amp; org partnerships</li>
                <li className="flex gap-3"><CheckCircle2 className="w-5 h-5 text-[#12ccf7] shrink-0" /> GAIN ATS SaaS (200+ orgs Year 2)</li>
                <li className="flex gap-3"><CheckCircle2 className="w-5 h-5 text-[#12ccf7] shrink-0" /> Individual &amp; Organization Membership</li>
                <li className="flex gap-3"><CheckCircle2 className="w-5 h-5 text-[#12ccf7] shrink-0" /> Career fairs and event revenue</li>
              </ul>
              <div className="pt-6 border-t border-white/10">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-1">Year 2 Target</div>
                <div className="text-4xl font-black text-white">$2.0M+</div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 space-y-6">
              <div className="inline-block px-3 py-1 bg-[#eb00b0]/20 text-[#eb00b0] rounded-full text-xs font-bold uppercase tracking-widest">
                501(c)(3) · Mission Revenue
              </div>
              <h3 className="text-2xl font-bold">Global GAIN</h3>
              <ul className="space-y-3 text-white/70 text-sm">
                <li className="flex gap-3"><CheckCircle2 className="w-5 h-5 text-[#eb00b0] shrink-0" /> Foundation grants (launching now)</li>
                <li className="flex gap-3"><CheckCircle2 className="w-5 h-5 text-[#eb00b0] shrink-0" /> Individual major donor giving</li>
                <li className="flex gap-3"><CheckCircle2 className="w-5 h-5 text-[#eb00b0] shrink-0" /> Democracy University tuition</li>
                <li className="flex gap-3"><CheckCircle2 className="w-5 h-5 text-[#eb00b0] shrink-0" /> International democracy grants</li>
              </ul>
              <div className="pt-6 border-t border-white/10">
                <div className="text-xs text-white/40 uppercase tracking-widest mb-1">Year 2 Target</div>
                <div className="text-4xl font-black text-white">$700K+</div>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}