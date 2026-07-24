import React from "react";
import PageMeta from "@/components/shared/PageMeta";
import {
  Users, Briefcase, Building2, Heart, Target, TrendingUp,
  Network, GraduationCap, Award, Shield, Sparkles, MessageSquare,
  FileText, Globe, CheckCircle2, DollarSign, BarChart3, ArrowRight,
  Mail, Phone, MapPin, Lightbulb, Handshake, Compass, Newspaper, Layout
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Prospectus() {
  const handleDownload = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-white text-black">
      <PageMeta title="GAIN Power — Fundraising Prospectus" />

      {/* Download button — triggers Save as PDF */}
      <button
        onClick={handleDownload}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-black text-white px-5 py-3 rounded-full shadow-2xl hover:bg-[#144FD9] transition-colors text-sm font-bold uppercase tracking-wider print:hidden"
      >
        <FileText className="w-4 h-4" /> Download PDF
      </button>

      <style>{`
        @media print {
          body { background: white !important; }
          .print\\:hidden { display: none !important; }
          a[href]:after { content: ""; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          section { break-inside: avoid; }
          .fixed { position: static !important; }
        }
      `}</style>

      {/* ============ COVER ============ */}
      <section className="bg-black text-white relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url('https://media.base44.com/images/public/698df6f8e4033c78a98bc691/d58dbd3f0_Bluechuckamyjasminereynapowerfulidea.png')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-black/90" />
        <div className="relative z-10 max-w-5xl mx-auto px-6 py-24 md:py-32">
          <div className="flex items-center gap-3 mb-10">
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png"
              alt="GAIN Power"
              className="w-12 h-12 rounded-xl"
            />
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/c0540f4fb_WhiteOfficial2023GAINPowerLogowide2500x500px.png"
              alt="GAIN Power"
              className="h-8 w-auto"
            />
          </div>

          <div className="inline-flex items-center gap-2 bg-[#BFFA30] text-black font-bold px-4 py-1.5 rounded-full text-xs uppercase tracking-wider mb-8">
            <FileText className="w-3.5 h-3.5" /> Fundraising Prospectus · 2026
          </div>

          <h1 className="font-black text-5xl md:text-7xl leading-[1.05] tracking-tight mb-6 uppercase">
            Build Community.
            <br />
            <span className="text-[#12CCF7]">Protect &amp; Promote</span>
            <br />
            Democracy.
          </h1>

          <p className="text-xl md:text-2xl text-white/80 max-w-3xl leading-relaxed font-light mb-10">
            GAIN Power is the leadership network and digital infrastructure for pro-democracy
            professionals — connecting organizers, campaigners, technologists, and changemakers
            across the progressive ecosystem.
          </p>

          <div className="flex flex-wrap gap-3">
            <div className="bg-white/10 border border-white/20 rounded-full px-5 py-2 text-sm font-medium text-white/90">
              📅 2026 Pre-Election Cycle
            </div>
            <div className="bg-white/10 border border-white/20 rounded-full px-5 py-2 text-sm font-medium text-white/90">
              🎯 $1.2M Bridge Round
            </div>
            <div className="bg-white/10 border border-white/20 rounded-full px-5 py-2 text-sm font-medium text-white/90">
              🔒 Confidential
            </div>
          </div>
        </div>
      </section>

      {/* ============ TABLE OF CONTENTS / AT A GLANCE ============ */}
      <section className="bg-[#BFFA30] text-black py-6">
        <div className="max-w-5xl mx-auto px-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm font-bold uppercase tracking-wider">
          <a href="#problem" className="hover:underline">The Problem</a>
          <span className="text-black/30">·</span>
          <a href="#solution" className="hover:underline">Our Solution</a>
          <span className="text-black/30">·</span>
          <a href="#platform" className="hover:underline">What We Do</a>
          <span className="text-black/30">·</span>
          <a href="#impact" className="hover:underline">Impact</a>
          <span className="text-black/30">·</span>
          <a href="#market" className="hover:underline">Market</a>
          <span className="text-black/30">·</span>
          <a href="#hubs" className="hover:underline">Hubs</a>
          <span className="text-black/30">·</span>
          <a href="#revenue" className="hover:underline">Revenue</a>
          <span className="text-black/30">·</span>
          <a href="#ask" className="hover:underline">The Ask</a>
        </div>
      </section>

      {/* ============ EXECUTIVE SUMMARY ============ */}
      <section className="py-20 px-6 max-w-5xl mx-auto">
        <div className="mb-12">
          <p className="text-[#144FD9] font-bold text-sm uppercase tracking-widest mb-3">Executive Summary</p>
          <h2 className="text-4xl md:text-5xl font-black leading-tight mb-6">
            The progressive movement needs <span className="text-[#144FD9]">shared infrastructure.</span>
          </h2>
        </div>
        <div className="prose prose-lg max-w-none text-lg text-black/75 leading-relaxed space-y-6">
          <p>
            American democracy faces an existential test. While the conservative movement has
            spent decades building coordinated, well-funded infrastructure — talent pipelines,
            vendor networks, media ecosystems, and training academies — the progressive movement
            still operates in silos. Talent is scattered across outdated job boards. Vendors
            can't be found or vetted. Training is fragmented. Campaigns reinvent the wheel every
            cycle.
          </p>
          <p>
            <strong>GAIN Power</strong> is the platform solving this. We are building the
            central digital hub where progressive professionals connect, find work, hire talent,
            discover vetted vendors, access training, share knowledge, and coordinate action — all
            in one place. Think LinkedIn + Indeed + Eventbrite + Upwork + MasterClass, purpose-built
            for the pro-democracy ecosystem.
          </p>
          <p>
            We are seeking <strong>$1.2 million in bridge funding</strong> to reach full scale
            and operational sustainability before the 2026 midterm elections — the most consequential
            cycle of our lifetime. This investment will fund platform hardening, AI-powered matching,
            member acquisition, and the launch of licensed tools that create durable, recurring revenue.
          </p>
        </div>
      </section>

      {/* ============ THE PROBLEM ============ */}
      <section id="problem" className="py-20 px-6 bg-[#F8F8FA] border-y border-black/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-[#EB00B0] font-bold text-sm uppercase tracking-widest mb-3">The Problem</p>
            <h2 className="text-4xl md:text-5xl font-black leading-tight">A movement working in <span className="text-[#EB00B0]">fragments</span></h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { icon: Users, title: "Scattered Talent", desc: "Progressive professionals can't find each other. No central directory means organizers, technologists, and campaigners operate in isolation, reinventing networks every cycle." },
              { icon: Briefcase, title: "Broken Hiring", desc: "Campaigns and nonprofits struggle to hire quickly. Generic job boards don't understand the movement. Diverse talent gets overlooked. Critical roles go unfilled." },
              { icon: Building2, title: "Invisible Vendors", desc: "Progressive organizations can't find vetted, values-aligned consultants and vendors. Procurement is slow, opaque, and expensive." },
              { icon: GraduationCap, title: "Fragmented Training", desc: "Hard-won knowledge doesn't transfer. Trainings are scattered across organizations with no shared curriculum, credentialing, or scale." },
              { icon: Handshake, title: "Lost Connections", desc: "Movement veterans retire or burn out, taking relationships and institutional knowledge with them. There is no permanent home for the community." },
              { icon: Shield, title: "Uneven Infrastructure", desc: "The right has CPAC, Heritage Foundation talent pipelines, and coordinated vendor networks. The left has listservs, spreadsheets, and luck." },
            ].map((item, i) => (
              <div key={i} className="bg-white p-8 rounded-2xl border border-black/5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-black rounded-xl shrink-0">
                    <item.icon className="w-6 h-6 text-[#BFFA30]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                    <p className="text-black/60 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ THE SOLUTION ============ */}
      <section id="solution" className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-[#12CCF7] font-bold text-sm uppercase tracking-widest mb-3">Our Solution</p>
          <h2 className="text-4xl md:text-5xl font-black leading-tight">One platform. <span className="text-[#12CCF7]">The whole movement.</span></h2>
          <p className="text-lg text-black/60 max-w-3xl mx-auto mt-6 leading-relaxed">
            GAIN Power unites the progressive ecosystem on a single, modern platform — replacing
            dozens of disconnected tools with one trusted, purpose-built home.
          </p>
        </div>
        <div className="bg-black text-white rounded-3xl p-10 md:p-16 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#144FD9] rounded-full blur-[100px] opacity-30" />
          <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <Network className="w-10 h-10 text-[#12CCF7] mx-auto mb-4" />
              <h3 className="font-bold text-xl mb-2">Connect</h3>
              <p className="text-white/70 leading-relaxed">Members build profiles, find allies, and grow their networks across the entire movement.</p>
            </div>
            <div>
              <Briefcase className="w-10 h-10 text-[#BFFA30] mx-auto mb-4" />
              <h3 className="font-bold text-xl mb-2">Hire &amp; Work</h3>
              <p className="text-white/70 leading-relaxed">Organizations post jobs, source talent, and procure vetted vendors — all in one place.</p>
            </div>
            <div>
              <GraduationCap className="w-10 h-10 text-[#EB00B0] mx-auto mb-4" />
              <h3 className="font-bold text-xl mb-2">Learn &amp; Grow</h3>
              <p className="text-white/70 leading-relaxed">Trainings, mentorship, and thought leadership build capacity that compounds every cycle.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ============ WHAT THE PLATFORM DOES ============ */}
      <section id="platform" className="py-20 px-6 bg-[#F8F8FA] border-y border-black/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-[#144FD9] font-bold text-sm uppercase tracking-widest mb-3">What the Platform Does</p>
            <h2 className="text-4xl md:text-5xl font-black leading-tight">A full-stack movement <span className="text-[#144FD9]">operating system</span></h2>
            <p className="text-lg text-black/60 max-w-3xl mx-auto mt-6 leading-relaxed">
              GAIN Power is not a single tool — it is an integrated suite of products that together
              form the connective tissue of the progressive ecosystem.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Users, title: "Member Network", desc: "Verified pro-democracy professionals build rich profiles with skills, expertise, values, and career history — searchable by the whole community.", color: "text-[#144FD9]" },
              { icon: Briefcase, title: "Jobs & Career Center", desc: "A purpose-built job board for campaigns, nonprofits, and political tech — with AI-powered candidate matching, 1-click apply, and saved searches.", color: "text-[#12CCF7]" },
              { icon: Building2, title: "Organization Directory", desc: "A searchable database of nonprofits, PACs, campaigns, and consultants — with reviews, ratings, and verified credentials.", color: "text-[#EB00B0]" },
              { icon: Sparkles, title: "Services Marketplace", desc: "A vetted marketplace where consultants sell services (graphic design, copywriting, data, ads) with packages, orders, and reviews.", color: "text-[#BFFA30]" },
              { icon: GraduationCap, title: "Learning Hub", desc: "Trainings, courses, certifications, and thought leadership — curated and searchable, building permanent movement capacity.", color: "text-[#144FD9]" },
              { icon: Award, title: "Awards & Recognition", desc: "Annual programs that celebrate excellence in the movement — building morale, visibility, and a shared culture of achievement.", color: "text-[#48F1D0]" },
              { icon: MessageSquare, title: "Messaging & Connections", desc: "Members connect, message, and build relationships — with advising sessions, mentorship, and introductions.", color: "text-[#12CCF7]" },
              { icon: Target, title: "Procurement & RFPs", desc: "Organizations post RFPs, receive proposals, and manage vendor relationships — streamlining movement-wide procurement.", color: "text-[#EB00B0]" },
              { icon: FileText, title: "Thought Leadership", desc: "Articles, case studies, and video masterclasses from movement leaders — capturing and spreading hard-won knowledge.", color: "text-[#144FD9]" },
              { icon: Globe, title: "Ecosystem Map", desc: "A visual map of the progressive ecosystem — organizations, people, and relationships, revealing gaps and opportunities.", color: "text-[#BFFA30]" },
              { icon: Lightbulb, title: "AI Career Tools", desc: "AI resume reviews, interview simulators, salary benchmarking, and career path planning — democratizing career advancement.", color: "text-[#48F1D0]" },
              { icon: Heart, title: "Values & Verification", desc: "Pro-democracy values, diversity markers, and verification badges — ensuring the network stays trusted and aligned.", color: "text-[#144FD9]" },
            ].map((item, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-black/5 hover:border-black/10 hover:shadow-md transition-all">
                <div className={`p-2.5 bg-black/5 rounded-lg w-fit mb-4`}>
                  <item.icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <h3 className="font-bold text-base mb-2">{item.title}</h3>
                <p className="text-sm text-black/60 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ HOW THE PLATFORM IS ORGANIZED: HUBS ============ */}
      <section id="hubs" className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-[#12CCF7] font-bold text-sm uppercase tracking-widest mb-3">How It's Organized</p>
          <h2 className="text-4xl md:text-5xl font-black leading-tight">Six hubs. <span className="text-[#12CCF7]">One home.</span></h2>
          <p className="text-lg text-black/60 max-w-3xl mx-auto mt-6 leading-relaxed">
            The platform is organized into intuitive hubs — each a destination in its own right,
            together forming a unified experience. Members navigate by what they need: find work,
            hire talent, discover vendors, learn, connect, or stay informed.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Careers Hub */}
          <div className="bg-white p-8 rounded-2xl border-2 border-[#144FD9]/20 hover:border-[#144FD9] transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-[#144FD9]/10 rounded-lg"><Briefcase className="w-6 h-6 text-[#144FD9]" /></div>
              <h3 className="font-black text-xl">Careers Hub</h3>
            </div>
            <p className="text-black/60 leading-relaxed mb-4">The jobs and career engine — where members find roles, advance careers, and where organizations source talent.</p>
            <ul className="space-y-2 text-sm text-black/70">
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#144FD9] shrink-0 mt-0.5" /> Find Jobs — campaign, nonprofit & political tech roles</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#144FD9] shrink-0 mt-0.5" /> AI Career Agent — personalized guidance & matching</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#144FD9] shrink-0 mt-0.5" /> Interview Simulator — practice with AI feedback</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#144FD9] shrink-0 mt-0.5" /> Salary Benchmarking — know your worth</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#144FD9] shrink-0 mt-0.5" /> AI Resume Review — optimized for political roles</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#144FD9] shrink-0 mt-0.5" /> Career Path — visualize your trajectory</li>
            </ul>
          </div>

          {/* Consultants Hub */}
          <div className="bg-white p-8 rounded-2xl border-2 border-[#12CCF7]/20 hover:border-[#12CCF7] transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-[#12CCF7]/10 rounded-lg"><Handshake className="w-6 h-6 text-[#12CCF7]" /></div>
              <h3 className="font-black text-xl">Consultants Hub</h3>
            </div>
            <p className="text-black/60 leading-relaxed mb-4">The vendor and services marketplace — where consultants list offerings and organizations procure vetted talent.</p>
            <ul className="space-y-2 text-sm text-black/70">
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#12CCF7] shrink-0 mt-0.5" /> Browse Consultants & Vendors — searchable directory</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#12CCF7] shrink-0 mt-0.5" /> Browse Services — packages with pricing & delivery</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#12CCF7] shrink-0 mt-0.5" /> Sell on GAIN — list your services as a consultant</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#12CCF7] shrink-0 mt-0.5" /> Manage Gigs — seller dashboard & order tracking</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#12CCF7] shrink-0 mt-0.5" /> My Orders — buyer & seller order management</li>
            </ul>
          </div>

          {/* Organizations Hub */}
          <div className="bg-white p-8 rounded-2xl border-2 border-[#EB00B0]/20 hover:border-[#EB00B0] transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-[#EB00B0]/10 rounded-lg"><Building2 className="w-6 h-6 text-[#EB00B0]" /></div>
              <h3 className="font-black text-xl">Organizations Hub</h3>
            </div>
            <p className="text-black/60 leading-relaxed mb-4">The organization directory and management center — where groups build profiles, post jobs, and get found.</p>
            <ul className="space-y-2 text-sm text-black/70">
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#EB00B0] shrink-0 mt-0.5" /> Nonprofits, PACs & Party Committees directory</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#EB00B0] shrink-0 mt-0.5" /> Candidate Campaigns directory</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#EB00B0] shrink-0 mt-0.5" /> Org profiles with reviews, ratings & verification</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#EB00B0] shrink-0 mt-0.5" /> Employer dashboard — post jobs, track applicants</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#EB00B0] shrink-0 mt-0.5" /> Procurement & RFP management tools</li>
            </ul>
          </div>

          {/* Community Hub */}
          <div className="bg-white p-8 rounded-2xl border-2 border-[#BFFA30] hover:border-[#BFFA30] transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-[#BFFA30]/20 rounded-lg"><Users className="w-6 h-6 text-[#8EC800]" /></div>
              <h3 className="font-black text-xl">Community Hub</h3>
            </div>
            <p className="text-black/60 leading-relaxed mb-4">The social heart of the network — where members connect, share, attend events, and build relationships.</p>
            <ul className="space-y-2 text-sm text-black/70">
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#8EC800] shrink-0 mt-0.5" /> Activity Feed — posts, updates & discussions</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#8EC800] shrink-0 mt-0.5" /> People — searchable member directory</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#8EC800] shrink-0 mt-0.5" /> Advisors — connect with experienced mentors</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#8EC800] shrink-0 mt-0.5" /> Events — networking, training & fundraisers</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#8EC800] shrink-0 mt-0.5" /> Ecosystem Map — visual network of the movement</li>
            </ul>
          </div>

          {/* Learning Hub */}
          <div className="bg-white p-8 rounded-2xl border-2 border-[#144FD9]/20 hover:border-[#144FD9] transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-[#144FD9]/10 rounded-lg"><GraduationCap className="w-6 h-6 text-[#144FD9]" /></div>
              <h3 className="font-black text-xl">Learning Hub</h3>
            </div>
            <p className="text-black/60 leading-relaxed mb-4">The knowledge center — where movement expertise is captured, shared, and turned into permanent capacity.</p>
            <ul className="space-y-2 text-sm text-black/70">
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#144FD9] shrink-0 mt-0.5" /> Thought Leadership — articles & case studies</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#144FD9] shrink-0 mt-0.5" /> Video Hub & Masterclasses — expert-led deep dives</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#144FD9] shrink-0 mt-0.5" /> Trainings — courses, webinars & certifications</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#144FD9] shrink-0 mt-0.5" /> Resources Hub — guides, tools, tips & Q&amp;A</li>
            </ul>
          </div>

          {/* Newsletters */}
          <div className="bg-white p-8 rounded-2xl border-2 border-[#EB00B0]/20 hover:border-[#EB00B0] transition-colors">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-[#EB00B0]/10 rounded-lg"><Newspaper className="w-6 h-6 text-[#EB00B0]" /></div>
              <h3 className="font-black text-xl">Newsletters & Media</h3>
            </div>
            <p className="text-black/60 leading-relaxed mb-4">A growing family of newsletters that extend GAIN Power's reach beyond the platform — into inboxes across the movement.</p>
            <ul className="space-y-2 text-sm text-black/70">
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#EB00B0] shrink-0 mt-0.5" /> GAIN Power newsletter</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#EB00B0] shrink-0 mt-0.5" /> JobsThatAreLeft — the movement's job digest</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#EB00B0] shrink-0 mt-0.5" /> RootsCamp — community & organizing</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#EB00B0] shrink-0 mt-0.5" /> ConsultantClass — for political consultants</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#EB00B0] shrink-0 mt-0.5" /> Democracy University — civic education</li>
              <li className="flex items-start gap-2"><ArrowRight className="w-4 h-4 text-[#EB00B0] shrink-0 mt-0.5" /> Democracy Activists News</li>
            </ul>
          </div>
        </div>

        {/* Navigation & member experience */}
        <div className="mt-12 bg-black text-white rounded-3xl p-10 md:p-14 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <Compass className="w-8 h-8 text-[#BFFA30]" />
              <p className="text-[#BFFA30] font-bold text-sm uppercase tracking-widest">Navigation & Member Experience</p>
            </div>
            <h3 className="font-black text-3xl mb-4 leading-tight">Built for how the movement actually works</h3>
            <p className="text-white/70 leading-relaxed mb-6">
              Every member gets a personalized dashboard. Top-level navigation guides users by intent —
              "For Individuals" surfaces profile, networking, coaching, and jobs; "For Organizations"
              surfaces hiring, procurement, and org management. A global search spans the entire platform:
              people, organizations, jobs, services, events, and content — all in one query.
            </p>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2"><Layout className="w-4 h-4 text-[#12CCF7] shrink-0 mt-0.5" /> Personalized home feed based on role, interests & activity</li>
              <li className="flex items-start gap-2"><Layout className="w-4 h-4 text-[#12CCF7] shrink-0 mt-0.5" /> Member profiles with skills, values, headshots & video pitches</li>
              <li className="flex items-start gap-2"><Layout className="w-4 h-4 text-[#12CCF7] shrink-0 mt-0.5" /> Messaging, connections & advising sessions</li>
              <li className="flex items-start gap-2"><Layout className="w-4 h-4 text-[#12CCF7] shrink-0 mt-0.5" /> Mobile-first design with bottom nav & swipe-to-discover jobs</li>
              <li className="flex items-start gap-2"><Layout className="w-4 h-4 text-[#12CCF7] shrink-0 mt-0.5" /> AI chat assistant available on every page</li>
              <li className="flex items-start gap-2"><Layout className="w-4 h-4 text-[#12CCF7] shrink-0 mt-0.5" /> Referrals, badges & engagement rewards</li>
            </ul>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
            <p className="text-white/50 text-xs uppercase tracking-widest font-bold mb-4">Content Types on the Platform</p>
            <div className="grid grid-cols-2 gap-3">
              {[
                "Member Profiles", "Organization Profiles", "Job Listings", "Service Packages",
                "Events", "Articles & Case Studies", "Videos & Masterclasses", "Trainings & Courses",
                "Reviews & Ratings", "Posts & Discussions", "Awards & Winners", "Ecosystem Map",
              ].map((t, i) => (
                <div key={i} className="bg-white/5 rounded-lg px-3 py-2 text-xs font-medium text-white/80 border border-white/5">{t}</div>
              ))}
            </div>
            <div className="mt-6 pt-6 border-t border-white/10">
              <p className="text-white/50 text-xs uppercase tracking-widest font-bold mb-3">Programs & Flagship Initiatives</p>
              <div className="flex flex-wrap gap-2">
                {["RootsCamp", "Career Fairs", "Employer Services (MPX)", "Democracy University", "Awards Programs"].map((p, i) => (
                  <span key={i} className="bg-[#BFFA30]/20 text-[#BFFA30] text-xs font-bold px-3 py-1 rounded-full">{p}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ PROGRAM PILLARS ============ */}
      <section className="py-20 px-6 bg-[#F8F8FA] border-y border-black/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-[#144FD9] font-bold text-sm uppercase tracking-widest mb-3">Program Pillars</p>
            <h2 className="text-4xl md:text-5xl font-black leading-tight">Six pillars hold up <span className="text-[#144FD9]">the movement</span></h2>
            <p className="text-lg text-black/60 max-w-3xl mx-auto mt-6 leading-relaxed">
              Every hub on the platform maps to one of our six program pillars — the strategic
              categories that organize how GAIN Power serves the pro-democracy ecosystem. Together,
              they form a complete, connected infrastructure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Shield, pillar: "A Code", title: "Values & Standards", desc: "Our shared code of conduct and pro-democracy values — the principles every member and organization agrees to uphold. Verification, diversity markers, and values alignment keep the network trusted.", connects: "Underpins every hub — profiles, orgs, vendors & content all carry values badges.", color: "text-[#144FD9]" },
              { icon: Briefcase, pillar: "Careers", title: "Jobs & Talent", desc: "The talent pipeline pillar — connecting members to roles and organizations to talent across campaigns, nonprofits, PACs, and political tech.", connects: "Careers Hub · Organization Hub (employer tools) · AI Career Agent", color: "text-[#12CCF7]" },
              { icon: Globe, pillar: "Convening", title: "Events & Gatherings", desc: "Bringing the movement together — in person and virtually. Networking, trainings, fundraisers, rallies, panels, career fairs, and flagship gatherings like RootsCamp.", connects: "Community Hub (Events) · Career Fairs · RootsCamp", color: "text-[#EB00B0]" },
              { icon: Users, pillar: "Community", title: "People & Organizations", desc: "The relational core — member profiles, organization directories, connections, messaging, advising, and the social fabric that makes the network sticky.", connects: "Community Hub · Organizations Hub · Member Profiles", color: "text-[#8EC800]" },
              { icon: FileText, pillar: "Content & Communications", title: "Knowledge & Media", desc: "Capturing and spreading hard-won knowledge — thought leadership, case studies, video masterclasses, trainings, newsletters, and the stories that shape the movement.", connects: "Learning Hub · Newsletters & Media · Thought Leadership", color: "text-[#144FD9]" },
              { icon: Handshake, pillar: "Coordination & Collaboration", title: "Procurement & Partnerships", desc: "The connective tissue for doing work together — RFPs, proposals, vendor procurement, service marketplaces, and tools that help organizations find and work with trusted partners.", connects: "Consultants Hub · Procurement & RFPs · Services Marketplace", color: "text-[#BFFA30]" },
            ].map((item, i) => (
              <div key={i} className="bg-white p-8 rounded-2xl border border-black/5 hover:shadow-lg transition-shadow flex flex-col">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 bg-black/5 rounded-lg">
                    <item.icon className={`w-6 h-6 ${item.color}`} />
                  </div>
                  <div>
                    <p className={`font-black text-xs uppercase tracking-widest ${item.color}`}>{item.pillar}</p>
                    <h3 className="font-bold text-lg leading-tight">{item.title}</h3>
                  </div>
                </div>
                <p className="text-sm text-black/60 leading-relaxed mb-4">{item.desc}</p>
                <div className="mt-auto pt-4 border-t border-black/5">
                  <p className="text-xs font-bold uppercase tracking-wider text-black/40 mb-1">Connects to</p>
                  <p className="text-xs text-black/70 leading-relaxed">{item.connects}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 bg-gradient-to-r from-[#144FD9] to-black rounded-3xl p-10 text-white text-center">
            <p className="text-[#BFFA30] font-bold text-sm uppercase tracking-widest mb-3">How It All Connects</p>
            <p className="text-lg text-white/80 leading-relaxed max-w-3xl mx-auto">
              A member discovers a job <span className="text-[#12CCF7] font-semibold">(Careers)</span>, joins the
              community <span className="text-[#8EC800] font-semibold">(Community)</span>, learns a new skill{" "}
              <span className="text-[#144FD9] font-semibold">(Content)</span>, attends a gathering{" "}
              <span className="text-[#EB00B0] font-semibold">(Convening)</span>, procures a vetted vendor{" "}
              <span className="text-[#BFFA30] font-semibold">(Coordination)</span> — all within a network bound by
              shared values <span className="text-white font-semibold">(A Code)</span>. That is the GAIN Power flywheel.
            </p>
          </div>
        </div>
      </section>

      {/* ============ WHO WE SERVE ============ */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-[#EB00B0] font-bold text-sm uppercase tracking-widest mb-3">Who We Serve</p>
          <h2 className="text-4xl md:text-5xl font-black leading-tight">Built for the <span className="text-[#EB00B0]">whole ecosystem</span></h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Users, title: "Individuals", desc: "Organizers, campaigners, fundraisers, communicators, technologists, data scientists, field directors, and changemakers at every career stage — from entry-level fellows to senior directors.", color: "border-[#144FD9]", bg: "bg-[#144FD9]/5" },
            { icon: Building2, title: "Organizations", desc: "Nonprofits (501c3/c4), PACs, Super PACs, party committees, candidate campaigns, ballot measures, labor unions, advocacy groups, and political consulting firms.", color: "border-[#EB00B0]", bg: "bg-[#EB00B0]/5" },
            { icon: Briefcase, title: "Vendors & Consultants", desc: "Political tech/data vendors, communications firms, fundraising consultants, field organizers, creative agencies, pollsters, and legal/compliance practices serving the movement.", color: "border-[#12CCF7]", bg: "bg-[#12CCF7]/5" },
          ].map((item, i) => (
            <div key={i} className={`p-8 rounded-2xl border-2 ${item.color} ${item.bg}`}>
              <item.icon className={`w-8 h-8 mb-4 ${item.color.replace('border-', 'text-')}`} />
              <h3 className="font-bold text-xl mb-3">{item.title}</h3>
              <p className="text-black/70 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============ IMPACT & TRACTION ============ */}
      <section id="impact" className="py-20 px-6 bg-black text-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-[#BFFA30] font-bold text-sm uppercase tracking-widest mb-3">Traction &amp; Impact</p>
            <h2 className="text-4xl md:text-5xl font-black leading-tight">A movement-scale <span className="text-[#12CCF7]">network</span></h2>
            <p className="text-lg text-white/60 max-w-3xl mx-auto mt-6 leading-relaxed">
              GAIN Power is already live, already growing, and already creating value — but we are
              just getting started.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { val: "100K+", label: "Progressive Professionals in Network", icon: Users, color: "text-[#12CCF7]" },
              { val: "5,000+", label: "Organizations & Employers", icon: Building2, color: "text-[#EB00B0]" },
              { val: "$5M+", label: "Economic Value Driven", icon: DollarSign, color: "text-[#BFFA30]" },
              { val: "50+", label: "Movement Partners & Allies", icon: Handshake, color: "text-[#48F1D0]" },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <stat.icon className={`w-8 h-8 mx-auto mb-4 ${stat.color}`} />
                <div className="text-4xl md:text-5xl font-black mb-2">{stat.val}</div>
                <div className="text-xs text-white/50 uppercase tracking-widest font-bold leading-tight">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ MARKET OPPORTUNITY ============ */}
      <section id="market" className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-[#144FD9] font-bold text-sm uppercase tracking-widest mb-3">Market Opportunity</p>
          <h2 className="text-4xl md:text-5xl font-black leading-tight">A massive, <span className="text-[#144FD9]">underserved</span> market</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6 text-lg text-black/75 leading-relaxed">
            <p>
              The progressive ecosystem is enormous — and it has no central platform. Every cycle,
              thousands of campaigns, nonprofits, and PACs collectively spend billions on hiring,
              vendors, technology, and training, with no shared infrastructure.
            </p>
            <ul className="space-y-4">
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-[#BFFA30] shrink-0 mt-1" /><span><strong>$15B+ spent annually</strong> on progressive campaigns, advocacy, and organizing in the U.S.</span></li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-[#BFFA30] shrink-0 mt-1" /><span><strong>Millions of professionals</strong> work in or adjacent to politics, advocacy, and government.</span></li>
              <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-[#BFFA30] shrink-0 mt-1" /><span><strong>Zero dedicated platforms</strong> serve this market the way LinkedIn serves tech or Indeed serves corporate hiring.</span></li>
            </ul>
            <p>
              GAIN Power is first-mover in a market that has been waiting for this solution for
              decades. The network effects are powerful: every new member makes the platform more
              valuable for every other member, and every cycle compounds our advantage.
            </p>
          </div>
          <div className="bg-gradient-to-br from-[#144FD9] to-black rounded-3xl p-10 text-white">
            <BarChart3 className="w-10 h-10 text-[#BFFA30] mb-6" />
            <h3 className="font-bold text-2xl mb-6">The Network Effect</h3>
            <div className="space-y-5">
              {[
                { label: "More members", result: "→ richer network, better matches" },
                { label: "More organizations", result: "→ more jobs & procurement" },
                { label: "More jobs filled", result: "→ more proof, more signups" },
                { label: "More data", result: "→ better AI, smarter matching" },
                { label: "Every cycle", result: "→ compounding advantage" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-[#12CCF7] shrink-0" />
                  <span className="font-semibold">{item.label}</span>
                  <span className="text-white/60">{item.result}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ ENTITY STRUCTURE ============ */}
      <section className="py-20 px-6 bg-[#F8F8FA] border-y border-black/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-[#12CCF7] font-bold text-sm uppercase tracking-widest mb-3">Entity Structure</p>
            <h2 className="text-4xl md:text-5xl font-black leading-tight">A <span className="text-[#12CCF7]">dual-engine</span> approach</h2>
            <p className="text-lg text-black/60 max-w-3xl mx-auto mt-6 leading-relaxed">
              GAIN Power operates through two coordinated entities, enabling both partisan and
              non-partisan work, and opening doors to both philanthropic and investment capital.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-black text-white p-10 rounded-3xl border-4 border-[#144FD9]">
              <h3 className="font-black text-2xl uppercase mb-2">GAIN Power LLC</h3>
              <p className="text-[#12CCF7] mb-8 uppercase tracking-widest text-xs font-bold">For-Profit Engine</p>
              <ul className="space-y-4 text-white/80">
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-[#BFFA30] shrink-0 mt-0.5" /> Serves partisan campaigns, PACs, and 501(c)(4) organizations</li>
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-[#BFFA30] shrink-0 mt-0.5" /> Drives marketplace, job board, and licensing revenue</li>
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-[#BFFA30] shrink-0 mt-0.5" /> Agile, fast-moving product development</li>
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-[#BFFA30] shrink-0 mt-0.5" /> Eligible for impact investment and revenue-based financing</li>
              </ul>
            </div>
            <div className="bg-white text-black p-10 rounded-3xl border-4 border-[#EB00B0] shadow-xl">
              <h3 className="font-black text-2xl uppercase mb-2">Global GAIN C3</h3>
              <p className="text-[#EB00B0] mb-8 uppercase tracking-widest text-xs font-bold">Nonprofit Foundation</p>
              <ul className="space-y-4 text-black/70">
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-[#144FD9] shrink-0 mt-0.5" /> Non-partisan 501(c)(3) educational mission</li>
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-[#144FD9] shrink-0 mt-0.5" /> Eligible for tax-deductible foundation grants</li>
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-[#144FD9] shrink-0 mt-0.5" /> Houses Democracy University, trainings, and scholarships</li>
                <li className="flex items-start gap-3"><CheckCircle2 className="w-5 h-5 text-[#144FD9] shrink-0 mt-0.5" /> Focuses on civic education and voter engagement</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ============ REVENUE MODEL ============ */}
      <section id="revenue" className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-[#BFFA30] font-bold text-sm uppercase tracking-widest mb-3">Revenue Model</p>
          <h2 className="text-4xl md:text-5xl font-black leading-tight">Diverse, <span className="text-[#BFFA30]">recurring</span> revenue streams</h2>
          <p className="text-lg text-black/60 max-w-3xl mx-auto mt-6 leading-relaxed">
            GAIN Power is built to be financially sustainable — not dependent on a single funding
            source. Multiple revenue streams create resilience and growth.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { icon: Briefcase, title: "Job Postings & Career Center", desc: "Organizations pay to post jobs and access candidate pools. Tiered pricing for featured placement and bulk packages.", color: "text-[#144FD9]" },
            { icon: Building2, title: "Organization Memberships", desc: "Tiered subscription plans (Small/Medium/Large) for organizations to manage teams, post jobs, and access premium tools.", color: "text-[#EB00B0]" },
            { icon: DollarSign, title: "Services Marketplace", desc: "Commission on gig orders processed through the platform's secure escrow and delivery system.", color: "text-[#12CCF7]" },
            { icon: Target, title: "GAIN ATS Licensing", desc: "White-label applicant tracking system licensed to campaigns and committees for candidate pipeline management.", color: "text-[#BFFA30]" },
            { icon: Sparkles, title: "Boost & Featured Content", desc: "Paid promotion for jobs, organizations, events, and services — amplifying reach across the network.", color: "text-[#48F1D0]" },
            { icon: Award, title: "Awards & Events", desc: "Sponsorships and ticket sales for awards programs, career fairs, and flagship events like RootsCamp.", color: "text-[#144FD9]" },
            { icon: GraduationCap, title: "Democracy University", desc: "Paid courses, certifications, and training programs — plus scholarships funded by foundations.", color: "text-[#EB00B0]" },
            { icon: FileText, title: "Digital Resources", desc: "Sale of templates, guides, toolkits, and premium content created by movement experts.", color: "text-[#12CCF7]" },
            { icon: Heart, title: "Grants & Donations", desc: "Foundation grants and individual donations supporting the nonprofit's educational mission.", color: "text-[#BFFA30]" },
          ].map((item, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-black/5 hover:shadow-md transition-shadow">
              <div className="p-2 bg-black/5 rounded-lg w-fit mb-4">
                <item.icon className={`w-5 h-5 ${item.color}`} />
              </div>
              <h3 className="font-bold text-base mb-2">{item.title}</h3>
              <p className="text-sm text-black/60 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============ ROADMAP ============ */}
      <section className="py-20 px-6 bg-[#F8F8FA] border-y border-black/5">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-[#144FD9] font-bold text-sm uppercase tracking-widest mb-3">Roadmap</p>
            <h2 className="text-4xl md:text-5xl font-black leading-tight">The path to <span className="text-[#144FD9]">2026 &amp; beyond</span></h2>
          </div>
          <div className="relative">
            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-black/10 hidden md:block" />
            <div className="space-y-8">
              {[
                { q: "Now", title: "Platform Hardening", desc: "Stabilize core platform, ship AI-powered matching and resume tools, and scale member acquisition to 100K+ verified professionals.", color: "bg-[#12CCF7]" },
                { q: "Q1 2026", title: "AI & Automation", desc: "Launch AI career agent, interview simulator, and salary benchmarking. Begin GAIN ATS licensing pilot with flagship campaigns.", color: "bg-[#BFFA30]" },
                { q: "Q2 2026", title: "Marketplace & Procurement", desc: "Scale the services marketplace and procurement/RFP tools. Launch Democracy University courses and certifications.", color: "bg-[#EB00B0]" },
                { q: "Q3 2026", title: "Election Readiness", desc: "Full-capacity operations for peak election hiring. National directory expansion. Awards programs and RootsCamp activation.", color: "bg-[#144FD9]" },
                { q: "Q4 2026 +", title: "Sustainability & Scale", desc: "Reach operational break-even. Begin $20M capital campaign for 2028 — permanently embedding GAIN Power in movement infrastructure.", color: "bg-[#48F1D0]" },
              ].map((item, i) => (
                <div key={i} className={`flex flex-col md:flex-row gap-4 ${i % 2 === 1 ? "md:flex-row-reverse" : ""}`}>
                  <div className="md:w-1/2 md:px-8">
                    <div className={`bg-white p-6 rounded-2xl border-l-4 shadow-sm ${item.color.replace('bg-', 'border-')}`}>
                      <div className={`inline-block ${item.color} text-black font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider mb-3`}>{item.q}</div>
                      <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                      <p className="text-sm text-black/60 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                  <div className="hidden md:flex items-center justify-center w-0">
                    <div className={`w-4 h-4 rounded-full ${item.color} border-4 border-white shadow`} />
                  </div>
                  <div className="md:w-1/2" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ THE ASK ============ */}
      <section id="ask" className="py-20 px-6 max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 bg-[#144FD9] text-white font-bold px-4 py-1.5 rounded-full text-xs uppercase tracking-wider mb-8">
          <DollarSign className="w-3.5 h-3.5" /> The Ask
        </div>
        <h2 className="text-4xl md:text-6xl font-black leading-tight mb-6">
          We are raising <span className="text-[#144FD9]">$1.2M</span>
          <br />to power the 2026 cycle.
        </h2>
        <p className="text-lg text-black/70 max-w-2xl mx-auto leading-relaxed mb-12">
          This bridge round funds platform hardening, AI tools, member acquisition, and the launch
          of licensed products — reaching operational sustainability before the midterms. Here is
          how the funds will be deployed:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left mb-12">
          {[
            { label: "Engineering & Platform Hardening", pct: "35%", desc: "Scaling infrastructure, security, and reliability for election-cycle traffic." },
            { label: "AI Tools & Automation", pct: "20%", desc: "AI matching, resume review, interview prep, and smart procurement." },
            { label: "Member Acquisition & Community", pct: "20%", desc: "Growth marketing, partnerships, and community management to reach 100K+ members." },
            { label: "Product Launches (ATS, University)", pct: "15%", desc: "GAIN ATS licensing pilot and Democracy University course development." },
            { label: "Operations & Compliance", pct: "10%", desc: "Legal, compliance, finance, and administrative capacity." },
          ].map((item, i) => (
            <div key={i} className="bg-[#F8F8FA] p-5 rounded-xl border border-black/5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-sm">{item.label}</h3>
                <span className="text-[#144FD9] font-black text-lg">{item.pct}</span>
              </div>
              <p className="text-xs text-black/60 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============ WHY NOW ============ */}
      <section className="py-16 px-6 bg-black text-white">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-[#BFFA30] font-bold text-sm uppercase tracking-widest mb-4">Why Now</p>
          <h2 className="text-3xl md:text-5xl font-black leading-tight mb-6">
            Six months. <span className="text-[#12CCF7]">One shot.</span> Build it now.
          </h2>
          <p className="text-lg text-white/70 leading-relaxed max-w-2xl mx-auto">
            The 2026 midterms will define the next decade of American democracy. The infrastructure
            must be in place <strong>before</strong> the cycle peaks — not during. Every week we wait
            is a week campaigns go without the talent and tools they need. The time to build is now.
          </p>
        </div>
      </section>

      {/* ============ CONTACT / CTA ============ */}
      <section className="py-20 px-6 max-w-4xl mx-auto text-center">
        <div className="bg-gradient-to-br from-[#BFFA30] to-[#12CCF7] rounded-3xl p-10 md:p-16 shadow-2xl">
          <h2 className="text-4xl md:text-5xl font-black text-black uppercase leading-none mb-6">
            Let's build this <br />together.
          </h2>
          <p className="text-lg text-black/70 font-bold uppercase tracking-wider mb-10">
            Partner with GAIN Power to protect &amp; promote democracy.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
            <a href="mailto:amy@gainiverse.com">
              <Button className="bg-black hover:bg-black/80 text-white rounded-full px-8 py-6 text-lg font-bold w-full sm:w-auto h-auto">
                <Mail className="w-5 h-5 mr-2" /> Email Amy
              </Button>
            </a>
            <a href="https://secure.actblue.com/donate/global-gain" target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="bg-white border-2 border-black text-black hover:bg-black hover:text-white rounded-full px-8 py-6 text-lg font-bold w-full sm:w-auto h-auto">
                Donate via ActBlue <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </a>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-black/70 font-medium">
            <span className="flex items-center gap-2"><Mail className="w-4 h-4" /> amy@gainiverse.com</span>
            <span className="flex items-center gap-2"><MapPin className="w-4 h-4" /> Washington, DC</span>
          </div>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="bg-black py-10 border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png"
              alt="GAIN Power"
              className="w-8 h-8 rounded-lg"
            />
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/c0540f4fb_WhiteOfficial2023GAINPowerLogowide2500x500px.png"
              alt="GAIN Power"
              className="h-5 w-auto"
            />
          </div>
          <p className="text-white/30 text-xs uppercase tracking-widest text-center">
            © {new Date().getFullYear()} GAIN Power LLC &amp; Global GAIN C3 · Confidential Prospectus
          </p>
        </div>
      </footer>
    </div>
  );
}