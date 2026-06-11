import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Briefcase, Building2, BookOpen, Award, Globe, Shield,
  BarChart2, MessageSquare, Zap, CheckCircle, ArrowRight, Star,
  Target, Heart, TrendingUp, Database, Lock, Layers, Mail,
  Calendar, FileText, ShoppingBag, Mic, Map, DollarSign, ChevronDown
} from 'lucide-react';

const SECTIONS = [
  { id: 'executive', label: 'Executive Summary' },
  { id: 'problem', label: 'The Problem' },
  { id: 'solution', label: 'The Solution' },
  { id: 'features', label: 'Platform Features' },
  { id: 'audience', label: 'Who It Serves' },
  { id: 'architecture', label: 'Technology' },
  { id: 'impact', label: 'Impact & Metrics' },
  { id: 'roadmap', label: 'Roadmap' },
];

const FEATURES = [
  {
    icon: Users,
    color: '#12ccf7',
    title: 'Member Profiles & Networking',
    desc: 'Verified individual profiles with skills, political values, work availability, endorsements, and social links. Connection requests, direct messaging, and a live activity feed keep the community engaged.',
    bullets: ['Skills & endorsements', 'Open-to-work / open-to-hire flags', 'Direct messaging & notifications', 'AI-powered matchmaking'],
  },
  {
    icon: Building2,
    color: '#bffa30',
    title: 'Organization Directory',
    desc: 'A searchable, filterable directory of progressive consultants, vendors, nonprofits, PACs, and campaigns. Advanced filters for values alignment (union-friendly, BIPOC-owned, women-owned) surface the right partners instantly.',
    bullets: ['Side-by-side vendor comparison', 'Case studies & testimonials', 'Claim & verification workflow', 'Ecosystem map visualization'],
  },
  {
    icon: Briefcase,
    color: '#eb00b0',
    title: 'Job Board & ATS',
    desc: 'End-to-end hiring infrastructure — from posting to placement. Organizations post jobs, manage applicants through a Kanban pipeline, schedule interviews, and collaborate on candidate feedback all in one place.',
    bullets: ['Paid job promotions (Job Flash, Featured)', 'Kanban applicant pipeline', 'Interview scheduling & feedback', '1-Click Apply with saved resume'],
  },
  {
    icon: FileText,
    color: '#144fd9',
    title: 'RFP & Procurement Portal',
    desc: 'Campaigns and nonprofits can broadcast Requests for Proposals to qualified vendors, who respond with structured proposals. Project dashboards track vendor evaluations through the full procurement lifecycle.',
    bullets: ['Broadcast RFPs to vetted vendors', 'Structured proposal submissions', 'Vendor shortlisting & scoring', 'Deliverables kanban for active projects'],
  },
  {
    icon: BookOpen,
    color: '#48f1d0',
    title: 'Learning & Thought Leadership',
    desc: 'A publishing hub where members and organizations share expertise through articles, video masterclasses, and curated trainings. Badges reward engagement and completion.',
    bullets: ['Article & video publishing', 'Curated training library', 'Engagement badges & progress', 'AI Career Agent & resume review'],
  },
  {
    icon: ShoppingBag,
    color: '#ffaffc',
    title: 'Digital Resource Marketplace',
    desc: 'Members buy, sell, or share digital assets — templates, datasets, playbooks, and guides — with Stripe-powered checkout and secure time-limited download links.',
    bullets: ['Free & paid resource listings', 'Stripe payments for creators', 'Secure download delivery', 'Creator revenue dashboard'],
  },
  {
    icon: Calendar,
    color: '#00bf63',
    title: 'Events & Ticketing',
    desc: 'Full event lifecycle management from creation to post-event recording. Free and paid ticketing, RSVP tracking, calendar integration, and attendance analytics.',
    bullets: ['Free & paid event ticketing', 'Virtual, in-person & hybrid', 'Post-event recordings', 'RSVP & attendance analytics'],
  },
  {
    icon: Award,
    color: '#12ccf7',
    title: 'Awards & Community Programs',
    desc: 'Annual recognition programs celebrate excellence across the progressive ecosystem. Community-driven nominations and public voting drive visibility and engagement.',
    bullets: ['Nomination & voting workflows', 'Winner announcements & galleries', 'Social sharing assets', 'Program landing pages'],
  },
  {
    icon: BarChart2,
    color: '#bffa30',
    title: 'Admin & Analytics Dashboard',
    desc: 'A comprehensive admin suite for content moderation, member management, CRM tracking, and platform analytics — giving the GAIN Power team full visibility and control.',
    bullets: ['Member & org CRM with lifecycle stages', 'Content approval workflows', 'Platform analytics & reporting', 'Profile completeness auditing'],
  },
];

const AUDIENCES = [
  { icon: '🗳️', title: 'Campaign Staffers & Operatives', desc: 'Find jobs, build their network, and connect with consultants who have done it before.' },
  { icon: '🏛️', title: 'Nonprofits & Advocacy Orgs', desc: 'Discover vendors, post jobs, share thought leadership, and recruit volunteers.' },
  { icon: '📣', title: 'Political Consultants & Vendors', desc: 'Get discovered by campaigns, respond to RFPs, post case studies, and hire staff.' },
  { icon: '🌱', title: 'Emerging Leaders & Students', desc: 'Access trainings, find mentors, and land entry-level roles in the progressive space.' },
  { icon: '💼', title: 'Recruiters & Hiring Managers', desc: 'Post jobs, manage applicants end-to-end, and find pre-vetted progressive talent.' },
  { icon: '🏆', title: 'Funders & Donors', desc: 'Discover high-impact organizations, review track records, and identify giving opportunities.' },
];

const TECH = [
  { icon: Layers, label: 'Frontend', detail: 'React + Tailwind CSS — responsive, accessible, mobile-first design system.' },
  { icon: Database, label: 'Backend', detail: "Scalable BaaS with Row-Level Security (RLS) ensuring users only access what they're authorized to see." },
  { icon: Lock, label: 'Auth & Access', detail: 'Email-based auth, admin approval workflows, bypass access codes, and role-based permissions.' },
  { icon: DollarSign, label: 'Payments', detail: 'Stripe for job posting purchases, event tickets, digital resource sales, membership plans, and boost credits.' },
  { icon: Zap, label: 'Integrations', detail: 'Slack notifications, LinkedIn auto-posting, Substack/newsletter sync, and calendar integrations.' },
  { icon: Shield, label: 'Security', detail: 'Domain allowlisting, spam detection, private file storage, and signed download URLs.' },
];

export default function Deck() {
  const [activeSection, setActiveSection] = useState('executive');

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveSection(id);
  };

  return (
    <div className="bg-white min-h-screen font-sans" style={{ fontFamily: 'Poppins, sans-serif' }}>

      {/* Sticky Nav */}
      <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-black/10 hidden md:block">
        <div className="max-w-7xl mx-auto px-6 flex items-center gap-1 h-12 overflow-x-auto">
          {SECTIONS.map(s => (
            <button
              key={s.id}
              onClick={() => scrollTo(s.id)}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                activeSection === s.id ? 'bg-black text-white' : 'text-black/50 hover:text-black'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Hero */}
      <section className="relative bg-black text-white overflow-hidden" style={{ minHeight: '85vh' }}>
        <div className="absolute inset-0 opacity-20" style={{
          background: 'radial-gradient(ellipse at 20% 50%, #12ccf7 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, #bffa30 0%, transparent 50%), radial-gradient(ellipse at 60% 80%, #eb00b0 0%, transparent 50%)'
        }} />
        <div className="relative max-w-6xl mx-auto px-6 py-24 md:py-40 flex flex-col justify-center" style={{ minHeight: '85vh' }}>
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/40 mb-4">Platform Proposal · 2026</p>
          <h1 className="text-5xl md:text-8xl font-black uppercase tracking-tight leading-none mb-8">
            GAIN<br />
            <span style={{ color: '#12ccf7' }}>Power</span>
          </h1>
          <p className="text-xl md:text-2xl text-white/80 font-light max-w-2xl leading-relaxed mb-10">
            The central operating system for the progressive and pro-democracy political ecosystem — connecting people, organizations, and opportunities.
          </p>
          <div className="flex flex-wrap gap-4">
            <button onClick={() => scrollTo('solution')} className="px-8 py-3 rounded-full font-bold text-sm uppercase tracking-wider text-black" style={{ background: '#12ccf7' }}>
              Explore the Platform
            </button>
            <button onClick={() => scrollTo('executive')} className="px-8 py-3 rounded-full font-bold text-sm uppercase tracking-wider border border-white/20 text-white hover:bg-white/10 transition-colors">
              Read the Summary
            </button>
          </div>
        </div>
        <button onClick={() => scrollTo('executive')} className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/40 hover:text-white/70 transition-colors animate-bounce">
          <ChevronDown className="w-6 h-6" />
        </button>
      </section>

      {/* Executive Summary */}
      <section id="executive" className="py-24 px-6 border-b border-black/8">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-black/30 mb-3">01 — Executive Summary</p>
          <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-8">What is GAIN Power?</h2>
          <div className="space-y-6 text-lg text-black/70 leading-relaxed">
            <p>
              <strong className="text-black">GAIN Power</strong> (Government & Advocacy Intelligence Network) is a membership platform and digital community purpose-built for progressive, pro-democracy professionals and the organizations they work with. It is the LinkedIn, Indeed, and Salesforce of the political left — combined into a single, values-aligned ecosystem.
            </p>
            <p>
              The platform serves a broad but interconnected community: campaign staffers, political consultants, nonprofit directors, advocacy organizers, funders, and emerging leaders. It gives them a verified, trusted space to connect, hire, learn, and collaborate — without navigating the noise of general-purpose social networks.
            </p>
            <p>
              GAIN Power generates revenue through membership subscriptions, job posting packages, event ticketing, digital marketplace transactions, and organization directory listings — creating a sustainable economic model aligned with its mission.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-14">
            {[
              { num: '9+', label: 'Core Platform Modules' },
              { num: '50+', label: 'Admin & Data Tools' },
              { num: '∞', label: 'Scalable Members' },
              { num: '100%', label: 'Values Aligned' },
            ].map(stat => (
              <div key={stat.label} className="text-center border border-black/8 rounded-2xl p-6">
                <p className="text-4xl font-black">{stat.num}</p>
                <p className="text-xs text-black/40 uppercase tracking-wider mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Problem */}
      <section id="problem" className="py-24 px-6 bg-black text-white border-b border-white/10">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-white/30 mb-3">02 — The Problem</p>
          <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-10">Progressive infrastructure is fragmented.</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {[
              { icon: '🔍', title: 'No Trusted Talent Network', desc: 'Finding vetted, values-aligned political talent means navigating personal networks, generic job boards, or expensive headhunters — with no way to verify alignment upfront.' },
              { icon: '🏢', title: 'No Unified Vendor Directory', desc: 'Campaigns waste weeks evaluating consultants scattered across LinkedIn, Twitter, and word-of-mouth. There\'s no single place to compare vendors by values, track record, and availability.' },
              { icon: '📚', title: 'Knowledge Doesn\'t Transfer', desc: 'Hard-won expertise from each election cycle lives in siloed email chains and burned-out brains. There\'s no persistent knowledge base where the movement learns from itself.' },
              { icon: '💸', title: 'Procurement is Opaque', desc: 'Small campaigns and nonprofits have no efficient way to find, evaluate, and hire vendors. RFP processes are manual, slow, and dominated by those with insider connections.' },
            ].map(p => (
              <div key={p.title} className="border border-white/10 rounded-2xl p-6">
                <p className="text-3xl mb-3">{p.icon}</p>
                <h3 className="text-lg font-bold mb-2">{p.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Solution */}
      <section id="solution" className="py-24 px-6 border-b border-black/8" style={{ background: '#12ccf7' }}>
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-black/40 mb-3">03 — The Solution</p>
          <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight text-black mb-8">One platform. The whole movement.</h2>
          <p className="text-xl text-black/80 leading-relaxed mb-12 max-w-2xl">
            GAIN Power consolidates the fractured infrastructure of the progressive ecosystem into a single, trusted platform — with the depth of a professional network, the utility of a job board, and the community of a movement.
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { label: 'For Individuals', desc: 'A professional home — profile, résumé, connections, job search, learning, and career coaching.' },
              { label: 'For Organizations', desc: 'A command center — directory presence, job posting, vendor procurement, and content publishing.' },
              { label: 'For the Movement', desc: 'Shared infrastructure — a knowledge base, a talent pipeline, and a vendor ecosystem that grows stronger each cycle.' },
            ].map(item => (
              <div key={item.label} className="bg-black/10 rounded-2xl p-6">
                <h3 className="font-black text-lg uppercase tracking-tight mb-2">{item.label}</h3>
                <p className="text-black/70 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6 border-b border-black/8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-black/30 mb-3">04 — Platform Features</p>
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight">Everything the ecosystem needs.</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(f => (
              <div key={f.title} className="border border-black/8 rounded-2xl p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ background: f.color + '22' }}>
                  <f.icon className="w-6 h-6" style={{ color: f.color === '#bffa30' ? '#7a9a00' : f.color }} />
                </div>
                <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                <p className="text-sm text-black/60 leading-relaxed mb-4">{f.desc}</p>
                <ul className="space-y-1.5">
                  {f.bullets.map(b => (
                    <li key={b} className="flex items-center gap-2 text-xs text-black/50">
                      <CheckCircle className="w-3.5 h-3.5 shrink-0" style={{ color: f.color === '#bffa30' ? '#7a9a00' : f.color }} />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Audience */}
      <section id="audience" className="py-24 px-6 bg-slate-50 border-b border-black/8">
        <div className="max-w-5xl mx-auto">
          <div className="mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-black/30 mb-3">05 — Who It Serves</p>
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight">Built for the people doing the work.</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {AUDIENCES.map(a => (
              <div key={a.title} className="bg-white border border-black/8 rounded-2xl p-6 hover:shadow-md transition-shadow">
                <p className="text-3xl mb-3">{a.icon}</p>
                <h3 className="font-bold text-base mb-1.5">{a.title}</h3>
                <p className="text-sm text-black/60 leading-relaxed">{a.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture */}
      <section id="architecture" className="py-24 px-6 border-b border-black/8">
        <div className="max-w-5xl mx-auto">
          <div className="mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-black/30 mb-3">06 — Technology</p>
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight">Built to scale. Built to last.</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {TECH.map(t => (
              <div key={t.label} className="flex items-start gap-4 border border-black/8 rounded-2xl p-6">
                <div className="w-11 h-11 rounded-xl bg-black/5 flex items-center justify-center shrink-0">
                  <t.icon className="w-5 h-5 text-black/60" />
                </div>
                <div>
                  <h3 className="font-bold mb-1">{t.label}</h3>
                  <p className="text-sm text-black/60 leading-relaxed">{t.detail}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-10 border border-black/8 rounded-2xl p-8 bg-slate-50">
            <h3 className="font-black text-lg uppercase tracking-tight mb-4">Security & Access Control</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                "Row-Level Security (RLS) on all entities — users see only what they're authorized to",
                'Admin approval workflows for member profiles and organization claims',
                'Domain allowlisting to prevent spam registrations',
                'Bypass access codes for invited-only onboarding flows',
                'Private file storage with time-limited signed download URLs',
                'Stripe webhook signature verification for payment security',
              ].map(item => (
                <div key={item} className="flex items-start gap-2 text-sm text-black/70">
                  <CheckCircle className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Impact */}
      <section id="impact" className="py-24 px-6 bg-black text-white border-b border-white/10">
        <div className="max-w-5xl mx-auto">
          <div className="mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-white/30 mb-3">07 — Impact & Mission</p>
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight">Why this matters.</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-10 items-start">
            <div className="space-y-6 text-white/70 leading-relaxed">
              <p>
                Every election cycle, the progressive movement re-learns the same lessons. Staff scatter after campaigns end. Vendor relationships don't carry over. Institutional knowledge evaporates. <strong className="text-white">GAIN Power breaks this cycle.</strong>
              </p>
              <p>
                By creating a persistent, searchable record of who has done what, where, and with what results, GAIN Power transforms the progressive ecosystem from a loose network of individuals into a coordinated, self-reinforcing community of practice.
              </p>
              <p>
                The platform is designed to be a <strong className="text-white">public good with a sustainable business model</strong> — free enough to be accessible, premium enough to fund ongoing development and community programs.
              </p>
            </div>
            <div className="space-y-4">
              {[
                { icon: '🎯', title: 'Reduce Wasted Spend', desc: 'Campaigns spend less time vetting vendors and more time doing the work.' },
                { icon: '🤝', title: 'Democratize Access', desc: 'First-generation political professionals get the same network advantages as insiders.' },
                { icon: '📈', title: 'Build Institutional Memory', desc: 'Lessons from each cycle are captured, shared, and built upon — not lost.' },
                { icon: '💪', title: 'Strengthen the Bench', desc: 'A robust talent pipeline means progressives can field competitive teams faster.' },
              ].map(item => (
                <div key={item.title} className="flex items-start gap-4 border border-white/10 rounded-xl p-4">
                  <span className="text-2xl">{item.icon}</span>
                  <div>
                    <h3 className="font-bold text-sm mb-0.5">{item.title}</h3>
                    <p className="text-white/50 text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Roadmap */}
      <section id="roadmap" className="py-24 px-6 border-b border-black/8">
        <div className="max-w-5xl mx-auto">
          <div className="mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-black/30 mb-3">08 — Roadmap</p>
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight">Phased build-out.</h2>
          </div>
          <div className="space-y-4">
            {[
              {
                phase: 'Phase 1 — Foundation', status: 'Complete', color: '#00bf63',
                items: ['Member profiles & authentication', 'Organization directory', 'Basic job board', 'Admin approval workflows', 'Messaging & notifications'],
              },
              {
                phase: 'Phase 2 — Commerce & Hiring', status: 'Complete', color: '#00bf63',
                items: ['Stripe payments & subscriptions', 'Full ATS with Kanban pipeline', 'Event ticketing', 'Digital resource marketplace', 'RFP & procurement portal'],
              },
              {
                phase: 'Phase 3 — Intelligence & AI', status: 'Active', color: '#12ccf7',
                items: ['AI Career Agent & coaching', 'AI resume review & feedback', 'Interview simulator', 'Salary benchmarking', 'Personalized content feed', 'LinkedIn auto-posting'],
              },
              {
                phase: 'Phase 4 — Growth & Scale', status: 'Planned', color: '#bffa30',
                items: ['Mobile app (iOS & Android)', 'Expanded awards programs', 'Ecosystem analytics dashboard', 'Advanced recruiter tools', 'API / data partnerships'],
              },
            ].map(row => (
              <div key={row.phase} className="border border-black/8 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-black text-lg">{row.phase}</h3>
                  <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full" style={{ background: row.color + '22', color: row.color === '#bffa30' ? '#7a9a00' : row.color }}>
                    {row.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {row.items.map(item => (
                    <span key={item} className="text-xs bg-black/5 text-black/60 px-3 py-1 rounded-full">{item}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6" style={{ background: '#bffa30' }}>
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-black uppercase tracking-tight text-black mb-6">
            Ready to power the movement?
          </h2>
          <p className="text-lg text-black/70 leading-relaxed mb-10">
            GAIN Power is live and growing. Join the network, list your organization, or partner with us to build the infrastructure the progressive ecosystem deserves.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/Apply" className="px-10 py-4 bg-black text-white rounded-full font-bold text-sm uppercase tracking-wider hover:bg-black/80 transition-colors">
              Join GAIN Power
            </Link>
            <Link to="/Contact" className="px-10 py-4 border-2 border-black text-black rounded-full font-bold text-sm uppercase tracking-wider hover:bg-black/5 transition-colors">
              Get in Touch
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}