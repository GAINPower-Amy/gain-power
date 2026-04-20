import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Trophy, Medal, Star, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageMeta from "../components/shared/PageMeta";

export default function ReferralLeaderboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (auth) {
        const me = await base44.auth.me();
        setUser(me);
      }
    })();
  }, []);

  const { data: referrals = [], isLoading: referralsLoading } = useQuery({
    queryKey: ["all-referrals"],
    queryFn: () => base44.entities.Referral.filter({ status: "approved" }, "-created_date", 1000),
  });

  const { data: allMembers = [], isLoading: membersLoading } = useQuery({
    queryKey: ["all-members-leaderboard"],
    queryFn: () => base44.entities.MemberProfile.list("-created_date", 1000),
  });

  const isLoading = referralsLoading || membersLoading;

  // Calculate scores
  const userScores = React.useMemo(() => {
    const scores = {};
    referrals.forEach(r => {
      if (!scores[r.referrer_email]) {
        scores[r.referrer_email] = { count: 0, email: r.referrer_email };
      }
      scores[r.referrer_email].count++;
    });

    const leaderboard = Object.values(scores).map(score => {
      const member = allMembers.find(m => m.user_email === score.email);
      return {
        ...score,
        member: member || { full_name: "Unknown Member", user_email: score.email }
      };
    }).sort((a, b) => b.count - a.count);

    return leaderboard;
  }, [referrals, allMembers]);

  const top10 = userScores.slice(0, 10);
  const myRankIndex = userScores.findIndex(s => s.email === user?.email);
  const myScore = userScores[myRankIndex];

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-[50vh]"><div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin"></div></div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <PageMeta title="Top Recruiters Leaderboard" description="See the top movement builders on GAIN Power." />
      
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-orange-500/20">
          <Trophy className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-2">Top Recruiters</h1>
        <p className="text-black/60 max-w-lg mx-auto">
          These leaders are building the movement by bringing new people into the GAIN Power community.
        </p>
      </div>

      <div className="bg-white border border-black/10 rounded-2xl shadow-sm overflow-hidden mb-8">
        <div className="bg-black/[0.02] border-b border-black/10 px-6 py-4 flex items-center justify-between">
          <h2 className="font-bold text-sm uppercase tracking-wider flex items-center gap-2">
            <Users className="w-4 h-4" /> Leaderboard
          </h2>
          <span className="text-xs font-semibold text-black/40 uppercase tracking-wider">Top 10</span>
        </div>
        
        <div className="divide-y divide-black/5">
          {top10.length === 0 ? (
            <div className="p-8 text-center text-black/40 text-sm">
              No referrals yet. Be the first to climb the leaderboard!
            </div>
          ) : (
            top10.map((entry, index) => {
              const member = entry.member;
              const hasBuilderBadge = entry.count >= 5;
              
              return (
                <div key={entry.email} className={`p-4 sm:p-6 flex items-center gap-4 hover:bg-black/[0.02] transition-colors ${index < 3 ? 'bg-gradient-to-r from-yellow-50/50 to-transparent' : ''}`}>
                  <div className="w-8 flex justify-center shrink-0">
                    {index === 0 ? <Medal className="w-8 h-8 text-yellow-500 fill-yellow-500" /> :
                     index === 1 ? <Medal className="w-7 h-7 text-slate-400 fill-slate-300" /> :
                     index === 2 ? <Medal className="w-6 h-6 text-amber-600 fill-amber-600" /> :
                     <span className="text-lg font-bold text-black/30">#{index + 1}</span>}
                  </div>
                  
                  <Link to={`/member/${entry.email}`} className="flex items-center gap-4 flex-1 min-w-0 group">
                    <div className="w-12 h-12 rounded-full bg-black/5 shrink-0 overflow-hidden flex items-center justify-center border border-black/10 group-hover:border-black/20 transition-colors">
                      {member.headshot ? (
                        <img src={member.headshot} alt={member.full_name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-lg font-bold text-black/20">{member.full_name?.[0] || "?"}</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-bold text-base group-hover:text-[#144fd9] transition-colors truncate">{member.full_name}</p>
                        {hasBuilderBadge && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-black text-white px-2 py-0.5 rounded-full" title="Movement Builder: 5+ Referrals">
                            <Star className="w-3 h-3 fill-[#bffa30] text-[#bffa30]" /> Movement Builder
                          </span>
                        )}
                      </div>
                      {(member.current_title || member.current_employer) && (
                        <p className="text-xs text-black/50 truncate mt-0.5">
                          {member.current_title}{member.current_title && member.current_employer ? ' at ' : ''}{member.current_employer}
                        </p>
                      )}
                    </div>
                  </Link>
                  
                  <div className="shrink-0 text-right">
                    <div className="text-2xl font-black text-black">{entry.count}</div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-black/40">Referrals</div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {user && (
        <div className="bg-black text-white rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#bffa30] rounded-full blur-[80px] opacity-10 pointer-events-none" />
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-xl font-bold">
              {myRankIndex >= 0 ? `#${myRankIndex + 1}` : '-'}
            </div>
            <div>
              <p className="font-bold text-lg">Your Rank</p>
              <p className="text-white/60 text-sm">
                {myScore ? `You have ${myScore.count} approved referrals` : "You haven't referred anyone yet"}
              </p>
            </div>
          </div>
          <Link to="/Referral" className="relative z-10 w-full sm:w-auto">
            <Button className="w-full sm:w-auto bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full font-bold uppercase tracking-wider text-xs px-6">
              Refer & Earn
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
}