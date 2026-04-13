import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Trophy, Star, Medal, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import WinnerSocialShare from "@/components/awards/WinnerSocialShare";

export default function WinnersGallery() {
  const [selectedYear, setSelectedYear] = useState("all");

  const { data: winners = [], isLoading } = useQuery({
    queryKey: ["public-award-winners"],
    queryFn: () => base44.entities.AwardWinner.filter({}, "-year,-month"),
  });

  const availableYears = useMemo(() => {
    const years = [...new Set(winners.map(w => w.year))];
    return years.sort((a, b) => b - a);
  }, [winners]);

  const filteredWinners = useMemo(() => {
    if (selectedYear === "all") return winners;
    return winners.filter(w => w.year.toString() === selectedYear.toString());
  }, [winners, selectedYear]);

  const groupedWinners = useMemo(() => {
    const grouped = {};
    filteredWinners.forEach(w => {
      const yearStr = w.year;
      if (!grouped[yearStr]) grouped[yearStr] = {};
      const catStr = w.category_name || "General";
      if (!grouped[yearStr][catStr]) grouped[yearStr][catStr] = [];
      grouped[yearStr][catStr].push(w);
    });
    return grouped;
  }, [filteredWinners]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-[#0a0a0a]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0a0a] to-[#1a1a1a] text-white py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight text-[#BFFA30] mb-4">
            Winners Gallery
          </h1>
          <p className="text-xl text-white/70 max-w-2xl mx-auto">
            Celebrating the outstanding individuals and organizations making a transformative impact.
          </p>
        </div>

        {availableYears.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            <Button
              variant={selectedYear === "all" ? "default" : "outline"}
              onClick={() => setSelectedYear("all")}
              className={`rounded-full ${selectedYear === "all" ? "bg-[#F720BB] text-white hover:bg-[#F720BB]/90 border-none" : "bg-transparent text-white border-white/20 hover:bg-white/10"}`}
            >
              All Time
            </Button>
            {availableYears.map(year => (
              <Button
                key={year}
                variant={selectedYear === year.toString() ? "default" : "outline"}
                onClick={() => setSelectedYear(year.toString())}
                className={`rounded-full ${selectedYear === year.toString() ? "bg-[#F720BB] text-white hover:bg-[#F720BB]/90 border-none" : "bg-transparent text-white border-white/20 hover:bg-white/10"}`}
              >
                {year}
              </Button>
            ))}
          </div>
        )}

        <div className="space-y-16">
          {Object.keys(groupedWinners).sort((a, b) => b - a).map(year => (
            <div key={year} className="space-y-8">
              <h2 className="text-3xl font-black uppercase border-b border-white/10 pb-2 flex items-center gap-3">
                <Trophy className="w-8 h-8 text-[#12ccf7]" /> {year} Honorees
              </h2>

              {Object.keys(groupedWinners[year]).sort().map(category => (
                <div key={category} className="bg-white/5 rounded-2xl p-6 border border-white/10">
                  <h3 className="text-xl font-bold uppercase mb-6 text-[#48f1d0]">{category}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {groupedWinners[year][category].sort((a,b) => {
                       const p = { winner: 1, runner_up: 2, honorable_mention: 3 };
                       return (p[a.placement] || 99) - (p[b.placement] || 99);
                    }).map(winner => (
                      <div key={winner.id} className="bg-black/40 rounded-xl overflow-hidden border border-white/5 flex flex-col h-full hover:border-white/20 transition-colors">
                        <div className="p-6 flex-1 flex flex-col items-center text-center">
                          <div className="relative mb-4">
                            {winner.nominee_headshot ? (
                              <img src={winner.nominee_headshot} alt={winner.nominee_name} className="w-24 h-24 rounded-full object-cover border-4 border-[#144fd9]" />
                            ) : (
                              <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center border-4 border-white/20">
                                <Award className="w-10 h-10 text-white/40" />
                              </div>
                            )}
                            <div className="absolute -bottom-3 -right-3 bg-white text-black p-1.5 rounded-full shadow-lg">
                              {winner.placement === "winner" ? <Trophy className="w-5 h-5 text-yellow-500" /> : 
                               winner.placement === "runner_up" ? <Medal className="w-5 h-5 text-gray-400" /> : 
                               <Star className="w-5 h-5 text-orange-400" />}
                            </div>
                          </div>
                          
                          <h4 className="text-lg font-bold">{winner.nominee_name}</h4>
                          {winner.nominee_org && <p className="text-sm text-white/50 mb-2">{winner.nominee_org}</p>}
                          <span className="inline-block px-3 py-1 bg-white/10 rounded-full text-xs font-bold uppercase tracking-wider mb-4">
                            {winner.placement.replace(/_/g, " ")}
                          </span>
                          
                          {winner.winner_quote && (
                            <blockquote className="mt-auto text-sm italic text-white/70 bg-white/5 p-4 rounded-lg border-l-2 border-[#BFFA30]">
                              "{winner.winner_quote}"
                            </blockquote>
                          )}
                          <div className="mt-4 pt-4 border-t border-white/10 w-full flex justify-center text-white">
                            <WinnerSocialShare winner={winner} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
          {Object.keys(groupedWinners).length === 0 && (
            <div className="text-center py-20 text-white/40">
              No winners found for the selected criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}