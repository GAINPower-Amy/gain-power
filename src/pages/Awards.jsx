import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import WinnerSocialShare from "@/components/awards/WinnerSocialShare";
import { useQuery } from "@tanstack/react-query";
import { Trophy, Star, ChevronRight, Award, Users, Building2, Zap, Mic, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

const BROADER_LABELS = {
  creative_communications: { label: "Creative Communications", icon: Mic, color: "#eb00b0" },
  inspirational_orgs: { label: "Inspirational Organizations", icon: Building2, color: "#12ccf7" },
  powerful_programs: { label: "Powerful Programs", icon: BookOpen, color: "#bffa30" },
  transformational_talent: { label: "Transformational Talent", icon: Users, color: "#48f1d0" },
  transformative_technology: { label: "Transformative Technology", icon: Zap, color: "#144fd9" },
};

const PLACEMENT_LABEL = { winner: "🏆 Winner", runner_up: "🥈 Runner-Up", honorable_mention: "⭐ Honorable Mention" };

export default function Awards() {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const { data: programs = [] } = useQuery({
    queryKey: ["award-programs"],
    queryFn: () => base44.entities.AwardProgram.filter({ status: "announced" }, "-year,-month"),
  });

  const { data: activePrograms = [] } = useQuery({
    queryKey: ["active-award-programs"],
    queryFn: () => base44.entities.AwardProgram.list("-year,-month", 10),
  });

  const { data: winners = [] } = useQuery({
    queryKey: ["award-winners", selectedYear],
    queryFn: () => base44.entities.AwardWinner.filter({ year: selectedYear }, "-month"),
  });

  const { data: recentWinners = [] } = useQuery({
    queryKey: ["recent-award-winners"],
    queryFn: () => base44.entities.AwardWinner.filter({ featured: true, placement: "winner" }, "-year,-month", 6),
  });

  const currentCycle = activePrograms.find(p =>
    p.status === "nominations_open" || p.status === "voting_open"
  );

  const years = [...new Set(programs.map(p => p.year))].sort((a, b) => b - a);
  if (years.length === 0) years.push(new Date().getFullYear());

  const winnersByCategory = winners.reduce((acc, w) => {
    if (!acc[w.category_name]) acc[w.category_name] = [];
    acc[w.category_name].push(w);
    return acc;
  }, {});

  return (
    <div className="bg-white min-h-screen">
      {/* Hero */}
      <section className="bg-black text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[600px] h-[400px] rounded-full bg-[#bffa30] blur-[200px] opacity-10 pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-20 relative">
          <div className="inline-flex items-center gap-2 bg-[#bffa30]/15 text-[#bffa30] text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-6">
            <Trophy className="w-3 h-3" /> GAIN Power Recognition
          </div>
          <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tight leading-tight mb-4">
            IDEA Awards<br /><span className="text-[#bffa30]">& Recognition</span>
          </h1>
          <p className="text-white/60 text-base max-w-xl leading-relaxed mb-8">
            Monthly recognition celebrating the most powerful people, organizations, programs, and tools in the pro-democracy movement. Nominations are community-driven. Winners are celebrated across the platform.
          </p>
          <div className="flex flex-wrap gap-3">
            {currentCycle && currentCycle.status === "nominations_open" && (
              <Link to="/AwardNominate">
                <Button className="bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full px-7 font-bold uppercase tracking-wider text-xs">
                  Nominate Someone →
                </Button>
              </Link>
            )}
            {currentCycle && currentCycle.status === "voting_open" && (
              <Link to="/AwardVote">
                <Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-7 font-bold uppercase tracking-wider text-xs">
                  Vote Now →
                </Button>
              </Link>
            )}
            <Link to="/AwardWinners">
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 rounded-full px-7 font-bold uppercase tracking-wider text-xs">
                Browse All Winners
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Current Cycle Banner */}
      {currentCycle && (
        <section className="border-b border-black/10 bg-black/3">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 flex items-center justify-between gap-4 flex-wrap">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-black/40 mb-0.5">
                {currentCycle.status === "nominations_open" ? "🟢 Nominations Open" : "🗳️ Voting Open"}
              </p>
              <h3 className="text-lg font-black uppercase">{currentCycle.title}</h3>
              <p className="text-xs text-black/50 mt-0.5">{currentCycle.description}</p>
            </div>
            <Link to={currentCycle.status === "nominations_open" ? "/AwardNominate" : "/AwardVote"}>
              <Button className="bg-black text-white rounded-full px-6 text-xs font-bold uppercase tracking-wider">
                {currentCycle.status === "nominations_open" ? "Submit Nomination" : "Cast Your Vote"} →
              </Button>
            </Link>
          </div>
        </section>
      )}

      {/* Award Categories Overview */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <div className="mb-10 border-b-2 border-black pb-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">What We Recognize</p>
          <h2 className="text-3xl font-black uppercase">5 Award Categories</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(BROADER_LABELS).map(([key, val]) => {
            const Icon = val.icon;
            return (
              <div key={key} className="border border-black/10 rounded-2xl p-6 hover:border-black/20 transition-colors">
                <Icon className="w-6 h-6 mb-3" style={{ color: val.color }} />
                <h3 className="font-black text-sm uppercase tracking-wide">{val.label}</h3>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Featured Winners */}
      {recentWinners.length > 0 && (
        <section className="bg-black text-white py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="mb-10 border-b border-white/10 pb-4 flex items-end justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/30 mb-1">Hall of Recognition</p>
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
                  <div key={w.id} className="border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-colors">
                    <div className="flex items-center gap-3 mb-3">
                      {w.nominee_headshot ? (
                        <img src={w.nominee_headshot} alt={w.nominee_name} className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white font-bold text-sm">
                          {w.nominee_name?.[0]}
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-sm text-white">{w.nominee_name}</p>
                        {w.nominee_org && <p className="text-[10px] text-white/40">{w.nominee_org}</p>}
                      </div>
                    </div>
                    <p className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: cat?.color }}>
                      🏆 {w.category_name}
                    </p>
                    <p className="text-[10px] text-white/30">{w.cycle_label}</p>
                    {w.winner_quote && (
                      <p className="text-xs text-white/50 mt-2 italic">"{w.winner_quote}"</p>
                    )}
                    <WinnerSocialShare winner={w} />
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <div className="mb-10 border-b-2 border-black pb-4">
          <h2 className="text-3xl font-black uppercase">How It Works</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: "01", title: "Nominations Open", desc: "Community members nominate people, orgs, programs, or tools in that month's featured categories." },
            { step: "02", title: "Admin Review", desc: "Nominations are reviewed and a shortlist is approved for the community vote." },
            { step: "03", title: "Community Votes", desc: "Members cast votes for their top picks in each category during the voting window." },
            { step: "04", title: "Winners Announced", desc: "Winners receive a badge on their profile, are featured on the homepage, and celebrated across the platform." },
          ].map(s => (
            <div key={s.step}>
              <p className="text-4xl font-black text-black/10 mb-2">{s.step}</p>
              <h3 className="font-bold text-sm uppercase tracking-wide mb-1">{s.title}</h3>
              <p className="text-xs text-black/50 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}