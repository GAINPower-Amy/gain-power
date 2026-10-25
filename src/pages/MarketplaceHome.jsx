import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MARKETPLACE_INTENTS, marketplaceResultsUrl } from "@/lib/marketplaceDecisionFramework";
import {
  Search, ArrowRight, Building2, UserRound, Monitor, HeartHandshake
} from "lucide-react";

const PROVIDER_TYPES = [
  { mode: "organization", label: "Consultants & Firms", description: "Agencies, consulting firms, vendors and service providers.", icon: Building2 },
  { mode: "individual", label: "Independent Consultants", description: "Freelancers, solo consultants and specialized professionals.", icon: UserRound },
  { mode: "technology_product", label: "Technology & Tools", description: "Platforms, products and technology built for political work.", icon: Monitor },
];

export default function MarketplaceHome() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const submitSearch = (event) => {
    event.preventDefault();
    const q = search.trim();
    navigate(`/DirectoryBusinesses?mode=organization${q ? `&q=${encodeURIComponent(q)}` : ""}`);
  };

  return (
    <div className="min-h-screen bg-[#f7f4ef]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10">
        <div className="rounded-[32px] bg-slate-950 text-white overflow-hidden px-6 py-12 md:px-12 md:py-16 lg:px-16 lg:py-20 relative">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,_#12ccf7,_transparent_32%),radial-gradient(circle_at_bottom_left,_#bffa30,_transparent_30%)]" />
          <div className="relative max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-white/80">
              <HeartHandshake className="w-4 h-4 text-[#bffa30]" /> GAIN Power Marketplace
            </div>
            <h1 className="mt-6 text-4xl md:text-6xl font-black tracking-tight leading-[0.98]">Who do you need to get the work done?</h1>
            <p className="mt-5 max-w-3xl text-lg md:text-xl leading-relaxed text-white/70">Find political consultants, firms, independent specialists and technology by what you actually need — then evaluate them using factual marketplace information and member-submitted professional experience.</p>

            <form onSubmit={submitSearch} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-3xl">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-black/30" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Try: pollster, direct mail, compliance, texting, fundraising..." className="h-14 w-full rounded-2xl bg-white pl-12 pr-4 text-sm text-black outline-none" />
              </div>
              <Button type="submit" className="h-14 rounded-2xl bg-[#12ccf7] px-7 text-black hover:bg-[#12ccf7]/90 font-bold">Search Marketplace <ArrowRight className="ml-2 w-4 h-4" /></Button>
            </form>

            <div className="mt-6 flex flex-wrap gap-2 text-xs text-white/60">
              <span>Not sure where to start?</span>
              <a href="#need" className="font-semibold text-white underline underline-offset-4">Browse by what you need</a>
              <span>or</span>
              <Link to="/recommendation-guidelines" className="font-semibold text-white underline underline-offset-4">see how GAIN recommendations work</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid md:grid-cols-3 gap-4">
          {PROVIDER_TYPES.map(({ mode, label, description, icon: Icon }) => (
            <Link key={mode} to={`/DirectoryBusinesses?mode=${mode}`} className="group rounded-2xl border border-[#ded8cf] bg-white p-5 hover:shadow-md transition-all">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#eef3ff] flex items-center justify-center"><Icon className="w-5 h-5 text-[#144fd9]" /></div>
                <div className="flex-1">
                  <h2 className="font-semibold text-lg group-hover:text-[#144fd9] transition-colors">{label}</h2>
                  <p className="mt-1 text-sm text-black/50 leading-relaxed">{description}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#144fd9]">Browse <ArrowRight className="w-3.5 h-3.5" /></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="need" className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="rounded-[26px] border border-[#ded8cf] bg-white p-6 md:p-8">
          <p className="text-xs uppercase tracking-[0.16em] font-semibold text-black/35">Start with the job to be done</p>
          <h2 className="text-2xl md:text-3xl font-black tracking-tight mt-2">I need to…</h2>
          <p className="text-sm text-black/50 mt-2 max-w-2xl">You do not need to know GAIN's taxonomy. Choose the task and we will route you into the right category, service family and provider type.</p>
          <div className="mt-5 flex flex-wrap gap-x-2 gap-y-1.5 text-sm">
            {MARKETPLACE_INTENTS.map((intent, i) => (
              <span key={`${intent.mode}:${intent.service}`} className="inline-flex items-center gap-2">
                <Link to={marketplaceResultsUrl(intent)} className="text-black/45 hover:text-[#144fd9] underline-offset-2 hover:underline transition-colors">
                  {intent.label}
                </Link>
                {i < MARKETPLACE_INTENTS.length - 1 && <span className="text-black/20">·</span>}
              </span>
            ))}
          </div>
          <div className="mt-6">
            <Link to="/DirectoryBusinesses?mode=organization" className="inline-flex items-center gap-1 text-sm font-semibold text-[#144fd9]">Browse everything <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}