import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Trophy, Users, Building2, Zap, Mic } from "lucide-react";
import WinnerSocialShare from "@/components/awards/WinnerSocialShare";

const BROADER_LABELS = {
  creative_communications:  { label: "Creative Communications",    icon: Mic,       color: "#48F1D0" },
  inspirational_orgs:       { label: "Inspirational Organizations", icon: Building2, color: "#FFAFFC" },
  powerful_programs:        { label: "Powerful Programs",           icon: Zap,       color: "#BFFA30" },
  transformational_talent:  { label: "Transformational Talent",     icon: Users,     color: "#F720BB" },
  transformative_technology:{ label: "Transformative Technology",   icon: Zap,       color: "#144FD9" },
};

const MONTHS = ["","January","February","March","April","May","June","July","August","September","October","November","December"];

export default function AwardWinners() {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedBroader, setSelectedBroader] = useState("all");

  const { data: winners = [] } = useQuery({
    queryKey: ["all-winners", selectedYear],
    queryFn: () => base44.entities.AwardWinner.filter({ year: selectedYear }, "-month"),
  });

  const years = [2025, 2026, 2027].filter(y => y <= new Date().getFullYear() + 1);
  const filtered = selectedBroader === "all" ? winners : winners.filter(w => w.broader_category === selectedBroader);

  const byMonth = filtered.reduce((acc, w) => {
    const key = `${w.month}`;
    if (!acc[key]) acc[key] = { month: w.month, categories: {} };
    if (!acc[key].categories[w.category_name]) acc[key].categories[w.category_name] = [];
    acc[key].categories[w.category_name].push(w);
    return acc;
  }, {});

  const sortedMonths = Object.values(byMonth).sort((a, b) => b.month - a.month);

  return (
    <div className="min-h-screen bg-black text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Condensed:wght@400;700&display=swap');`}</style>

      {/* Header */}
      <section className="relative overflow-hidden bg-black text-white">
        <div className="absolute left-0 top-0 bottom-0 w-2 bg-[#F720BB]" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-[#144FD9] blur-[240px] opacity-15 pointer-events-none" />
        <div className="max-w-5xl mx-auto px-6 sm:px-10 py-20 relative">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F720BB] mb-3" style={{ fontFamily: "'IBM Plex Sans Condensed', sans-serif" }}>
            GAIN Power · Powerful IDEA Awards
          </p>
          <h1 className="text-5xl md:text-7xl font-black uppercase leading-tight mb-3">
            AWARD<br /><span className="text-[#F720BB]">WINNERS</span>
          </h1>
          <p className="text-white/40 text-sm">The full archive of GAIN Power recognition, by month and category.</p>
        </div>
      </section>

      {/* Filters */}
      <div className="border-b border-white/10 sticky top-16 bg-black z-10">
        <div className="max-w-5xl mx-auto px-6 sm:px-10 py-4 flex items-center gap-2 flex-wrap">
          {years.map(y => (
            <button key={y} onClick={() => setSelectedYear(y)}
              className={`px-4 py-1.5 text-xs font-black uppercase border-2 transition-colors ${selectedYear === y ? "border-[#BFFA30] bg-[#BFFA30] text-black" : "border-white/20 text-white/50 hover:border-white/40"}`}>
              {y}
            </button>
          ))}
          <div className="w-px h-5 bg-white/10 mx-1" />
          <button onClick={() => setSelectedBroader("all")}
            className={`px-4 py-1.5 text-xs font-black uppercase border-2 transition-colors ${selectedBroader === "all" ? "border-white bg-white text-black" : "border-white/20 text-white/50 hover:border-white/40"}`}>
            All
          </button>
          {Object.entries(BROADER_LABELS).map(([key, val]) => (
            <button key={key} onClick={() => setSelectedBroader(key)}
              style={selectedBroader === key ? { borderColor: val.color, background: val.color, color: "#000" } : {}}
              className={`px-4 py-1.5 text-xs font-black uppercase border-2 transition-colors ${selectedBroader !== key ? "border-white/20 text-white/50 hover:border-white/40" : ""}`}>
              {val.label}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Winners */}
      {selectedBroader === "all" && winners.some(w => w.featured) && (
        <div className="max-w-5xl mx-auto px-6 sm:px-10 py-12 border-b border-white/10">
          <h2 className="text-3xl font-black uppercase text-[#F720BB] mb-8" style={{ fontFamily: "'IBM Plex Sans Condensed', sans-serif" }}>Featured Winners</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {winners.filter(w => w.featured).map(w => (
              <div key={`featured-${w.id}`} className="border-2 border-[#F720BB] p-6 relative bg-[#F720BB]/5">
                <span className="inline-block text-[10px] font-black px-2.5 py-1 mb-4 uppercase tracking-wide bg-[#F720BB] text-black">
                  ⭐ Featured {w.placement.replace(/_/g, " ")}
                </span>
                <div className="flex items-center gap-4 mb-4">
                  {w.nominee_headshot ? (
                    <img src={w.nominee_headshot} alt={w.nominee_name} className="w-16 h-16 object-cover rounded-full border-2 border-[#F720BB]" />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center text-xl font-black text-white border-2 border-[#F720BB]">
                      {w.nominee_name?.[0]}
                    </div>
                  )}
                  <div>
                    <p className="font-black text-xl text-white uppercase">{w.nominee_name}</p>
                    <p className="text-sm text-[#F720BB]">{w.category_name}</p>
                    {w.nominee_org && <p className="text-xs text-white/60">{w.nominee_org}</p>}
                  </div>
                </div>
                {w.winner_quote && (
                  <p className="text-sm text-white/80 italic border-l-2 border-[#F720BB] pl-4 py-1">"{w.winner_quote}"</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Winners */}
      <div className="max-w-5xl mx-auto px-6 sm:px-10 py-12">
        {sortedMonths.length === 0 ? (
          <div className="text-center py-20 text-white/20">
            <Trophy className="w-14 h-14 mx-auto mb-4 opacity-20" />
            <p className="font-black uppercase">No winners announced yet for {selectedYear}.</p>
          </div>
        ) : (
          <div className="space-y-14">
            {sortedMonths.map(({ month, categories }) => (
              <div key={month}>
                <h2 className="text-3xl font-black uppercase border-b-2 border-[#BFFA30] pb-3 mb-8 text-[#BFFA30]"
                  style={{ fontFamily: "'IBM Plex Sans Condensed', sans-serif" }}>
                  {MONTHS[month]} {selectedYear}
                </h2>
                <div className="space-y-8">
                  {Object.entries(categories).map(([catName, catWinners]) => {
                    const broader = catWinners[0]?.broader_category;
                    const broadInfo = BROADER_LABELS[broader];
                    return (
                      <div key={catName}>
                        <div className="flex items-center gap-3 mb-4 pb-2 border-b border-white/10">
                          {broadInfo && <broadInfo.icon className="w-4 h-4" style={{ color: broadInfo.color }} />}
                          <h3 className="text-sm font-black uppercase tracking-widest text-white">{catName}</h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {catWinners.sort((a, b) => {
                            const order = { winner: 0, runner_up: 1, honorable_mention: 2 };
                            return order[a.placement] - order[b.placement];
                          }).map(w => {
                            const accentColor = broadInfo?.color || "#BFFA30";
                            const isWinner = w.placement === "winner";
                            return (
                              <div key={w.id} className="border border-white/10 p-4 relative hover:border-white/20 transition-colors"
                                style={isWinner ? { borderColor: `${accentColor}60` } : {}}>
                                <div className="absolute left-0 top-0 bottom-0 w-1" style={{ background: accentColor }} />
                                <span className="inline-block text-[10px] font-black px-2.5 py-1 mb-3 uppercase tracking-wide ml-3"
                                  style={isWinner ? { background: accentColor, color: "#000" } : { background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.6)" }}>
                                  {w.placement === "winner" ? "🏆 Winner" : w.placement === "runner_up" ? "🥈 Runner-Up" : "⭐ Honorable Mention"}
                                </span>
                                <div className="flex items-center gap-3 ml-3">
                                  {w.nominee_headshot ? (
                                    <img src={w.nominee_headshot} alt={w.nominee_name} className="w-9 h-9 object-cover grayscale" />
                                  ) : (
                                    <div className="w-9 h-9 bg-white/10 flex items-center justify-center text-sm font-black text-white">
                                      {w.nominee_name?.[0]}
                                    </div>
                                  )}
                                  <div>
                                    <p className="font-black text-sm text-white uppercase">{w.nominee_name}</p>
                                    {w.nominee_org && <p className="text-[10px] text-white/40">{w.nominee_org}</p>}
                                  </div>
                                </div>
                                {w.winner_quote && (
                                  <p className="text-xs text-white/40 mt-2 italic ml-3">"{w.winner_quote}"</p>
                                )}
                                <div className="ml-3"><WinnerSocialShare winner={w} /></div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}