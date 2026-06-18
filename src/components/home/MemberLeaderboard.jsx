import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Crown, Medal, MessageSquare, Award as AwardIcon, TrendingUp } from "lucide-react";

function daysAgo(date) {
  return Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
}

export default function MemberLeaderboard() {
  const { data: profiles = [], isLoading } = useQuery({
    queryKey: ["member-leaderboard-profiles"],
    queryFn: () => base44.entities.MemberProfile.filter(
      { status: "approved" },
      "-last_active_date",
      60
    ),
    staleTime: 90000,
  });

  const { data: memberPosts = [] } = useQuery({
    queryKey: ["member-leaderboard-posts"],
    queryFn: () => base44.entities.MemberPost.filter(
      { status: "published" },
      "-published_at",
      80
    ),
    staleTime: 90000,
  });

  const { data: nominations = [] } = useQuery({
    queryKey: ["member-leaderboard-nominations"],
    queryFn: () => base44.entities.AwardNomination.filter(
      { status: "approved" },
      "-created_date",
      80
    ),
    staleTime: 90000,
  });

  if (isLoading && !profiles.length) return null;

  // Score each member
  const scored = profiles.map(p => {
    const postCount = memberPosts.filter(mp => mp.author_email === p.user_email).length;
    const nomCount = nominations.filter(
      n => (n.nominee_email === p.user_email || n.nominator_email === p.user_email) && n.status === "approved"
    ).length;

    // Activity freshness bonus (max 5 points for active this week)
    const activeBonus = p.last_active_date ? Math.max(0, 5 - Math.floor(daysAgo(p.last_active_date) / 7)) : 0;

    // Tag completeness bonus (up to 3)
    const tagBonus = Math.min(3, Math.floor(((p.expertise_tags?.length || 0) + (p.interest_tags?.length || 0)) / 3));

    const score = (postCount * 3) + (nomCount * 5) + activeBonus + tagBonus;

    return {
      ...p,
      postCount,
      nomCount,
      score,
    };
  })
    .filter(m => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  if (scored.length === 0) return null;

  const rankStyles = {
    0: { bg: "bg-amber-50", border: "border-amber-200", icon: Crown, iconColor: "text-amber-500", rank: "🥇" },
    1: { bg: "bg-slate-50", border: "border-slate-200", icon: Medal, iconColor: "text-slate-400", rank: "🥈" },
    2: { bg: "bg-orange-50", border: "border-orange-200", icon: Medal, iconColor: "text-orange-500", rank: "🥉" },
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
      <div className="flex items-end justify-between mb-8 border-b-4 border-black pb-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-[#bffa30]" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Top Contributors</p>
            <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Leaderboard</h2>
          </div>
        </div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-black/20 mb-1 hidden sm:block">
          Posts &amp; Nominations
        </p>
      </div>

      {/* Top 3 podium */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {scored.slice(0, 3).map((m, idx) => {
          const style = rankStyles[idx];
          const Icon = style.icon;
          return (
            <Link
              key={m.id}
              to={`/member/${m.user_email}`}
              className={`${style.bg} ${style.border} border-2 rounded-2xl p-4 sm:p-5 hover:shadow-lg transition-shadow group text-center flex flex-col items-center`}
            >
              <span className="text-2xl mb-2">{style.rank}</span>
              <div className={`w-14 h-14 rounded-full bg-gradient-to-br from-[#12ccf7] to-[#eb00b0] p-0.5 mb-3`}>
                <div className="w-full h-full rounded-full bg-white overflow-hidden">
                  {m.headshot ? (
                    <img src={m.headshot} alt={m.full_name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-lg font-black text-black/20">
                      {m.full_name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                  )}
                </div>
              </div>
              <h3 className="text-sm font-black uppercase tracking-tight text-black group-hover:underline truncate w-full">
                {m.full_name}
              </h3>
              {m.current_title && (
                <p className="text-[11px] text-black/40 truncate w-full mt-0.5">{m.current_title}</p>
              )}
              <div className="flex items-center gap-3 mt-3">
                {m.postCount > 0 && (
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-black/40">
                    <MessageSquare className="w-3 h-3" /> {m.postCount}
                  </span>
                )}
                {m.nomCount > 0 && (
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-black/40">
                    <AwardIcon className="w-3 h-3" /> {m.nomCount}
                  </span>
                )}
              </div>
              <p className="text-[10px] font-black tracking-tighter mt-2 px-2 py-0.5 rounded-full bg-black text-white">
                {m.score} pts
              </p>
            </Link>
          );
        })}
      </div>

      {/* Ranks 4-10 */}
      {scored.length > 3 && (
        <div className="bg-white rounded-2xl border-2 border-black overflow-hidden">
          <div className="divide-y divide-black/5">
            {scored.slice(3).map((m, idx) => (
              <Link
                key={m.id}
                to={`/member/${m.user_email}`}
                className="flex items-center gap-4 px-5 py-3 hover:bg-black/[0.02] transition-colors group"
              >
                <span className="w-8 text-center text-sm font-black text-black/20">{idx + 4}</span>
                <div className="w-10 h-10 rounded-full bg-black/5 overflow-hidden shrink-0">
                  {m.headshot ? (
                    <img src={m.headshot} alt={m.full_name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs font-black text-black/20">
                      {m.full_name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-black group-hover:underline truncate">{m.full_name}</h4>
                  {m.current_title && (
                    <p className="text-[11px] text-black/40 truncate">{m.current_title}</p>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold text-black/30">
                  {m.postCount > 0 && (
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" /> {m.postCount}
                    </span>
                  )}
                  {m.nomCount > 0 && (
                    <span className="flex items-center gap-1">
                      <AwardIcon className="w-3 h-3" /> {m.nomCount}
                    </span>
                  )}
                </div>
                <span className="text-xs font-black text-black/20 w-12 text-right">{m.score} pts</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Scoring legend */}
      <div className="flex justify-center gap-4 mt-4">
        <span className="text-[10px] font-medium text-black/20">
          <MessageSquare className="w-2.5 h-2.5 inline mr-1" />Post = 3pts
        </span>
        <span className="text-[10px] font-medium text-black/20">
          <AwardIcon className="w-2.5 h-2.5 inline mr-1" />Nomination = 5pts
        </span>
      </div>
    </section>
  );
}