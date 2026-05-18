import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import WinnerSocialShare from "@/components/awards/WinnerSocialShare";
import { useQuery } from "@tanstack/react-query";
import { Trophy, ChevronRight, Users, Building2, Zap, Mic, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

// Official IDEA Awards brand palette
const BROADER_LABELS = {
  creative_communications:  { label: "Creative Communications",   icon: Mic,       color: "#48f1d0" },
  inspirational_orgs:       { label: "Inspirational Organizations",icon: Building2, color: "#eb00b0" },
  powerful_programs:        { label: "Powerful Programs",          icon: Zap,       color: "#48f1d0" },
  transformational_talent:  { label: "Transformational Talent",    icon: Users,     color: "#eb00b0" },
  transformative_technology:{ label: "Transformative Technology",  icon: Zap,       color: "#48f1d0" },
};

export default function Awards() {
  const { data: activePrograms = [] } = useQuery({
    queryKey: ["active-award-programs"],
    queryFn: () => base44.entities.AwardProgram.list("-year,-month", 10),
  });

  const { data: recentWinners = [] } = useQuery({
    queryKey: ["recent-award-winners"],
    queryFn: () => base44.entities.AwardWinner.filter({ featured: true, placement: "winner" }, "-year,-month", 6),
  });

  const currentCycle = activePrograms.find(p =>
    p.status === "nominations_open" || p.status === "voting_open"
  );

  return (
    <div className="bg-black min-h-screen" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Condensed:wght@400;700&display=swap');`}</style>

      {/* Hero */}
      <section className="relative overflow-hidden bg-black text-white">
        {/* Left accent bar */}
        <div className="absolute left-0 top-0 bottom-0 w-2 bg-[#eb00b0]" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-[#eb00b0] blur-[260px] opacity-15 pointer-events-none" />
        <div className="max-w-5xl mx-auto px-6 sm:px-10 py-24 relative">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#48f1d0] mb-3" style={{ fontFamily: "'IBM Plex Sans Condensed', sans-serif" }}>
            GAIN Power · 5th Annual
          </p>
          <h1 className="text-6xl md:text-8xl font-black uppercase leading-[0.9] tracking-tight mb-2">
            POWERFUL<br />
            <span className="text-[#eb00b0]">IDEA</span><br />
            AWARDS
          </h1>
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-white/40 mb-6" style={{ fontFamily: "'IBM Plex Sans Condensed', sans-serif" }}>
            Impact on Democracy, Elections &amp; Advocacy
          </p>
          <p className="text-white/50 text-sm max-w-lg leading-relaxed mb-10">
            Recognizing the boldest, bravest, most impactful leaders, campaigns, communications, organizations, and technology in the pro-democracy movement.
          </p>
          <div className="flex flex-wrap gap-3">
            {currentCycle?.status === "nominations_open" && (
              <Link to="/AwardNominate">
                <Button className="bg-[#eb00b0] text-white hover:bg-[#eb00b0]/90 rounded-none px-8 py-3 font-black uppercase tracking-wider text-xs">
                  Nominate Someone →
                </Button>
              </Link>
            )}
            {currentCycle?.status === "voting_open" && (
              <Link to="/AwardVote">
                <Button className="bg-[#eb00b0] text-white hover:bg-[#eb00b0]/90 rounded-none px-8 py-3 font-black uppercase tracking-wider text-xs">
                  Vote Now →
                </Button>
              </Link>
            )}
            <Link to="/AwardWinners">
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 rounded-none px-8 py-3 font-black uppercase tracking-wider text-xs bg-transparent">
                Browse All Winners
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Current Cycle Banner */}
      {currentCycle && (
        <section className="border-y border-white/10 bg-white/5">
          <div className="max-w-5xl mx-auto px-6 sm:px-10 py-5 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#48f1d0] mb-0.5" style={{ fontFamily: "'IBM Plex Sans Condensed', sans-serif" }}>
                {currentCycle.status === "nominations_open" ? "🟢 Nominations Open" : "🗳️ Voting Open"}
              </p>
              <h3 className="text-lg font-black uppercase text-white">{currentCycle.title}</h3>
              {currentCycle.description && <p className="text-xs text-white/40 mt-0.5">{currentCycle.description}</p>}
            </div>
            <Link to={currentCycle.status === "nominations_open" ? "/AwardNominate" : "/AwardVote"}>
              <Button className="bg-white text-black rounded-none px-6 text-xs font-black uppercase tracking-wider hover:bg-white/90">
                {currentCycle.status === "nominations_open" ? "Submit Nomination" : "Cast Your Vote"} →
              </Button>
            </Link>
          </div>
        </section>
      )}

      {/* 5 Award Categories */}
      <section className="max-w-5xl mx-auto px-6 sm:px-10 py-16">
        <div className="mb-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/30 mb-1" style={{ fontFamily: "'IBM Plex Sans Condensed', sans-serif" }}>What We Recognize</p>
          <h2 className="text-3xl font-black uppercase text-white">5 Award Categories</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.entries(BROADER_LABELS).map(([key, val]) => {
            const Icon = val.icon;
            return (
              <div key={key} className="border border-white/10 p-6 hover:border-white/20 transition-colors relative">
                {/* Left accent bar per brand guideline */}
                <div className="absolute left-0 top-0 bottom-0 w-1" style={{ background: val.color }} />
                <Icon className="w-5 h-5 mb-4 ml-2" style={{ color: val.color }} />
                <h3 className="font-black text-sm uppercase tracking-wide text-white ml-2">{val.label}</h3>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Featured Winners */}
      {recentWinners.length > 0 && (
        <section className="border-t border-white/10 py-16">
          <div className="max-w-5xl mx-auto px-6 sm:px-10">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/30 mb-1" style={{ fontFamily: "'IBM Plex Sans Condensed', sans-serif" }}>Hall of Recognition</p>
                <h2 className="text-3xl font-black uppercase text-white">Recent Winners</h2>
              </div>
              <Link to="/AwardWinners" className="text-xs font-bold uppercase tracking-wider text-white/40 hover:text-white flex items-center gap-1">
                All Winners <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentWinners.map(w => {
                const cat = BROADER_LABELS[w.broader_category];
                return (
                  <div key={w.id} className="border border-white/10 p-5 hover:border-white/20 transition-colors relative">
                    <div className="absolute left-0 top-0 bottom-0 w-1" style={{ background: cat?.color || "#48f1d0" }} />
                    <div className="flex items-center gap-3 mb-3 pl-3">
                      {w.nominee_headshot ? (
                        <img src={w.nominee_headshot} alt={w.nominee_name} className="w-10 h-10 object-cover grayscale" />
                      ) : (
                        <div className="w-10 h-10 bg-white/10 flex items-center justify-center text-white font-black text-sm">
                          {w.nominee_name?.[0]}
                        </div>
                      )}
                      <div>
                        <p className="font-black text-sm text-white uppercase">{w.nominee_name}</p>
                        {w.nominee_org && <p className="text-[10px] text-white/40">{w.nominee_org}</p>}
                      </div>
                    </div>
                    <p className="text-[10px] font-bold uppercase tracking-wider mb-1 pl-3" style={{ color: cat?.color }}>
                      🏆 {w.category_name}
                    </p>
                    <p className="text-[10px] text-white/30 pl-3">{w.cycle_label}</p>
                    {w.winner_quote && (
                      <p className="text-xs text-white/50 mt-2 italic pl-3">"{w.winner_quote}"</p>
                    )}
                    <div className="pl-3"><WinnerSocialShare winner={w} /></div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="border-t border-white/10 py-16">
        <div className="max-w-5xl mx-auto px-6 sm:px-10">
          <div className="mb-10">
            <h2 className="text-3xl font-black uppercase text-white">How It Works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: "01", title: "Nominations Open", desc: "Community members nominate people, orgs, programs, or tools in that month's featured categories.", color: "#eb00b0" },
              { step: "02", title: "Admin Review", desc: "Nominations are reviewed and a shortlist is approved for the community vote.", color: "#48f1d0" },
              { step: "03", title: "Community Votes", desc: "Members cast votes for their top picks in each category during the voting window.", color: "#eb00b0" },
              { step: "04", title: "Winners Announced", desc: "Winners receive recognition on their profile, are featured on the homepage, and celebrated across the platform.", color: "#48f1d0" },
            ].map(s => (
              <div key={s.step} className="border-l-2 pl-4" style={{ borderColor: s.color }}>
                <p className="text-3xl font-black mb-2" style={{ color: s.color }}>{s.step}</p>
                <h3 className="font-black text-sm uppercase tracking-wide text-white mb-1">{s.title}</h3>
                <p className="text-xs text-white/40 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}