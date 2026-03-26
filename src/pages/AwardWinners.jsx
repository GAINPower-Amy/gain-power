import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Trophy, Mic, Building2, BookOpen, Users, Zap } from "lucide-react";
import WinnerSocialShare from "@/components/awards/WinnerSocialShare";

const BROADER_LABELS = {
  creative_communications: { label: "Creative Communications", icon: Mic, color: "#eb00b0" },
  inspirational_orgs: { label: "Inspirational Organizations", icon: Building2, color: "#12ccf7" },
  powerful_programs: { label: "Powerful Programs", icon: BookOpen, color: "#bffa30" },
  transformational_talent: { label: "Transformational Talent", icon: Users, color: "#48f1d0" },
  transformative_technology: { label: "Transformative Technology", icon: Zap, color: "#144fd9" },
};

const PLACEMENT_COLORS = {
  winner: { bg: "bg-[#bffa30]", text: "text-black", label: "🏆 Winner" },
  runner_up: { bg: "bg-black/5", text: "text-black", label: "🥈 Runner-Up" },
  honorable_mention: { bg: "bg-black/5", text: "text-black/60", label: "⭐ Honorable Mention" },
};

const MONTHS = ["", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function AwardWinners() {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedBroader, setSelectedBroader] = useState("all");

  const { data: winners = [] } = useQuery({
    queryKey: ["all-winners", selectedYear],
    queryFn: () => base44.entities.AwardWinner.filter({ year: selectedYear }, "-month"),
  });

  const years = [2025, 2026, 2027].filter(y => y <= new Date().getFullYear() + 1);

  const filtered = selectedBroader === "all" ? winners : winners.filter(w => w.broader_category === selectedBroader);

  // Group by month, then category
  const byMonth = filtered.reduce((acc, w) => {
    const key = `${w.month}`;
    if (!acc[key]) acc[key] = { month: w.month, categories: {} };
    if (!acc[key].categories[w.category_name]) acc[key].categories[w.category_name] = [];
    acc[key].categories[w.category_name].push(w);
    return acc;
  }, {});

  const sortedMonths = Object.values(byMonth).sort((a, b) => b.month - a.month);

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="bg-black text-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="inline-flex items-center gap-2 bg-[#bffa30]/15 text-[#bffa30] text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-6">
            <Trophy className="w-3 h-3" /> Hall of Recognition
          </div>
          <h1 className="text-5xl font-black uppercase mb-2">Award Winners</h1>
          <p className="text-white/50 text-sm">The full archive of GAIN Power recognition, by month and category.</p>
        </div>
      </section>

      {/* Filters */}
      <div className="border-b border-black/10 sticky top-16 bg-white z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3 flex-wrap">
          {years.map(y => (
            <button key={y} onClick={() => setSelectedYear(y)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase border-2 transition-colors ${selectedYear === y ? "border-black bg-black text-white" : "border-black/10 text-black/50 hover:border-black/30"}`}>
              {y}
            </button>
          ))}
          <div className="w-px h-5 bg-black/10 mx-1" />
          <button onClick={() => setSelectedBroader("all")}
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase border-2 transition-colors ${selectedBroader === "all" ? "border-black bg-black text-white" : "border-black/10 text-black/50 hover:border-black/30"}`}>
            All Categories
          </button>
          {Object.entries(BROADER_LABELS).map(([key, val]) => (
            <button key={key} onClick={() => setSelectedBroader(key)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase border-2 transition-colors ${selectedBroader === key ? "border-black bg-black text-white" : "border-black/10 text-black/50 hover:border-black/30"}`}>
              {val.label}
            </button>
          ))}
        </div>
      </div>

      {/* Winners */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        {sortedMonths.length === 0 ? (
          <div className="text-center py-20 text-black/30">
            <Trophy className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p className="font-bold">No winners announced yet for {selectedYear}.</p>
          </div>
        ) : (
          <div className="space-y-14">
            {sortedMonths.map(({ month, categories }) => (
              <div key={month}>
                <h2 className="text-2xl font-black uppercase border-b-2 border-black pb-3 mb-6">
                  {MONTHS[month]} {selectedYear}
                </h2>
                <div className="space-y-8">
                  {Object.entries(categories).map(([catName, catWinners]) => {
                    const broader = catWinners[0]?.broader_category;
                    const broadInfo = BROADER_LABELS[broader];
                    return (
                      <div key={catName}>
                        <div className="flex items-center gap-2 mb-3">
                          {broadInfo && <broadInfo.icon className="w-4 h-4" style={{ color: broadInfo.color }} />}
                          <h3 className="text-sm font-black uppercase tracking-wider">{catName}</h3>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                          {catWinners.sort((a, b) => {
                            const order = { winner: 0, runner_up: 1, honorable_mention: 2 };
                            return order[a.placement] - order[b.placement];
                          }).map(w => {
                            const place = PLACEMENT_COLORS[w.placement];
                            return (
                              <div key={w.id} className="border border-black/10 rounded-xl p-4">
                                <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mb-3 ${place.bg} ${place.text}`}>
                                  {place.label}
                                </span>
                                <div className="flex items-center gap-3">
                                  {w.nominee_headshot ? (
                                    <img src={w.nominee_headshot} alt={w.nominee_name} className="w-9 h-9 rounded-full object-cover" />
                                  ) : (
                                    <div className="w-9 h-9 rounded-full bg-black/10 flex items-center justify-center text-sm font-bold">
                                      {w.nominee_name?.[0]}
                                    </div>
                                  )}
                                  <div>
                                    <p className="font-bold text-sm">{w.nominee_name}</p>
                                    {w.nominee_org && <p className="text-[10px] text-black/40">{w.nominee_org}</p>}
                                  </div>
                                </div>
                                {w.winner_quote && (
                                  <p className="text-xs text-black/50 mt-2 italic">"{w.winner_quote}"</p>
                                )}
                                <WinnerSocialShare winner={w} />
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