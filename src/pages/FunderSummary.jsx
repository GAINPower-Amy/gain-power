import React from "react";
import { Link } from "react-router-dom";
import PageMeta from "@/components/shared/PageMeta";
import {
  ArrowRight,
  Briefcase,
  GraduationCap,
  Users,
  LineChart,
  Network,
  ShieldCheck,
  Mail,
} from "lucide-react";

const CAREER_POINTS = [
  {
    icon: Briefcase,
    title: "Jobs & Hiring",
    text: "A career hub where operatives, organizers, fundraisers, communicators, and technologists find roles — and campaigns and causes find proven talent.",
  },
  {
    icon: GraduationCap,
    title: "Skill Building",
    text: "Trainings, AI career tools, mentorship, and thought leadership that help progressive professionals grow at every stage.",
  },
  {
    icon: Users,
    title: "Network & Community",
    text: "A trusted home for the pro-democracy workforce to connect, share, and organize — across campaigns, orgs, and cycles.",
  },
];

const MARKETPLACE_POINTS = [
  {
    icon: Network,
    title: "One Trusted Marketplace",
    text: "The first real marketplace for political services, consulting, and technology — replacing word-of-mouth with searchable, reviewed, verified profiles.",
  },
  {
    icon: LineChart,
    title: "Faster Procurement",
    text: "RFPs and proposals flow through one system, so campaigns and organizations find the right partner in days, not weeks.",
  },
  {
    icon: ShieldCheck,
    title: "Vetted & Accountable",
    text: "Reviews, verified relationships, and transparent pricing raise the bar for quality across the ecosystem.",
  },
];

export default function FunderSummary() {
  return (
    <div className="min-h-screen bg-white text-black font-sans">
      <PageMeta title="Funder Summary" />

      {/* Minimal top bar */}
      <header className="border-b border-black/10">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-[#12ccf7]" />
            <span className="font-bold tracking-tight">GAIN Power</span>
          </Link>
          <a
            href="mailto:hello@gainpower.app"
            className="text-sm font-medium text-black/60 hover:text-black transition-colors"
          >
            Contact Us
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-black/40 mb-4">
          Funder Brief
        </p>
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight">
          The professional network and marketplace for the{" "}
          <span className="text-[#144fd9]">pro-democracy workforce</span>
        </h1>
        <p className="mt-6 text-lg text-black/60 max-w-2xl mx-auto leading-relaxed">
          GAIN Power advances the careers of the people who power progressive
          campaigns and causes — and builds the first real marketplace for
          political services, consulting, and technology.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <a
            href="mailto:hello@gainpower.app"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#12ccf7] text-black text-sm font-bold uppercase tracking-wide rounded-full hover:bg-[#12ccf7]/90 transition-colors"
          >
            <Mail className="w-4 h-4" /> Partner With Us
          </a>
          <Link
            to="/about"
            className="inline-flex items-center gap-2 px-6 py-3 border border-black/15 text-black text-sm font-bold uppercase tracking-wide rounded-full hover:bg-black/5 transition-colors"
          >
            Learn More <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Careers */}
      <section className="max-w-4xl mx-auto px-6 py-16 border-t border-black/10">
        <h2 className="text-2xl font-black tracking-tight mb-2">
          Careers come first
        </h2>
        <p className="text-black/60 mb-10 max-w-2xl">
          We lead with professional development — because a stronger workforce
          builds a stronger movement.
        </p>
        <div className="grid sm:grid-cols-3 gap-6">
          {CAREER_POINTS.map((p) => (
            <div
              key={p.title}
              className="p-6 rounded-2xl border border-black/10 hover:border-black/20 transition-colors"
            >
              <p.icon className="w-6 h-6 text-[#144fd9] mb-4" />
              <h3 className="font-bold mb-2">{p.title}</h3>
              <p className="text-sm text-black/60 leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Marketplace */}
      <section className="max-w-4xl mx-auto px-6 py-16 border-t border-black/10">
        <h2 className="text-2xl font-black tracking-tight mb-2">
          The first marketplace for political services &amp; technology
        </h2>
        <p className="text-black/60 mb-10 max-w-2xl">
          Today, campaigns find vendors through guesswork and Rolodexes. We're
          replacing that with one transparent, trusted market.
        </p>
        <div className="grid sm:grid-cols-3 gap-6">
          {MARKETPLACE_POINTS.map((p) => (
            <div
              key={p.title}
              className="p-6 rounded-2xl bg-[#12ccf7]/5 hover:bg-[#12ccf7]/10 transition-colors"
            >
              <p.icon className="w-6 h-6 text-[#144fd9] mb-4" />
              <h3 className="font-bold mb-2">{p.title}</h3>
              <p className="text-sm text-black/60 leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why it matters */}
      <section className="max-w-4xl mx-auto px-6 py-16 border-t border-black/10">
        <div className="rounded-3xl bg-black text-white p-10 sm:p-14 text-center">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            Stronger people. Faster campaigns. Durable power.
          </h2>
          <p className="mt-4 text-white/60 max-w-2xl mx-auto leading-relaxed">
            By investing in the professionals and infrastructure behind every
            progressive campaign and cause, GAIN Power strengthens the ecosystem
            that wins elections and builds power that lasts.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-black/10">
        <div className="max-w-4xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-black/40">
            © 2026 GAIN Power. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link to="/about" className="text-xs text-black/40 hover:text-black transition-colors">About</Link>
            <Link to="/pricing" className="text-xs text-black/40 hover:text-black transition-colors">Pricing</Link>
            <Link to="/contact" className="text-xs text-black/40 hover:text-black transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}