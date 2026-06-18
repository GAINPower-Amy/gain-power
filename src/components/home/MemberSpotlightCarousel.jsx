import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { ChevronLeft, ChevronRight, MessageSquare, Award, Clock, Sparkles, Pause, Play } from "lucide-react";

function timeSince(date) {
  const diff = Date.now() - new Date(date).getTime();
  const days = Math.floor(diff / 86400000);
  if (days < 1) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export default function MemberSpotlightCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const { data: profiles = [] } = useQuery({
    queryKey: ["member-spotlight-profiles"],
    queryFn: async () => {
      const all = await base44.entities.MemberProfile.filter(
        { status: "approved" },
        "-last_active_date",
        30
      );
      return all.filter(p => p.expertise_tags?.length > 0 || p.interest_tags?.length > 0);
    },
    staleTime: 60000,
  });

  const { data: memberPosts = [] } = useQuery({
    queryKey: ["member-spotlight-posts"],
    queryFn: () => base44.entities.MemberPost.filter(
      { status: "published" },
      "-published_at",
      50
    ),
    staleTime: 60000,
  });

  const { data: nominations = [] } = useQuery({
    queryKey: ["member-spotlight-nominations"],
    queryFn: () => base44.entities.AwardNomination.filter(
      { status: "approved" },
      "-created_date",
      50
    ),
    staleTime: 60000,
  });

  const getMemberActivity = useCallback((email) => {
    const posts = memberPosts.filter(p => p.author_email === email).length;
    const noms = nominations.filter(n =>
      (n.nominee_email === email || n.nominator_email === email) && n.status === "approved"
    ).length;
    return { posts, nominations: noms };
  }, [memberPosts, nominations]);

  const activeProfiles = profiles.filter(p => {
    const activity = getMemberActivity(p.user_email);
    return activity.posts > 0 || activity.nominations > 0;
  });

  useEffect(() => {
    if (activeProfiles.length <= 1 || isPaused) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeProfiles.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [activeProfiles.length, isPaused]);

  useEffect(() => {
    setCurrentIndex(0);
  }, [activeProfiles.length]);

  if (activeProfiles.length === 0) return null;

  const member = activeProfiles[currentIndex];
  const activity = member ? getMemberActivity(member.user_email) : { posts: 0, nominations: 0 };
  const allTags = [...(member.expertise_tags || []), ...(member.interest_tags || [])];

  const goTo = (idx) => {
    setCurrentIndex(idx);
  };

  const goPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + activeProfiles.length) % activeProfiles.length);
  };

  const goNext = () => {
    setCurrentIndex((prev) => (prev + 1) % activeProfiles.length);
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
      <div className="flex items-end justify-between mb-8 border-b-4 border-black pb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#eb00b0]" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Active Members</p>
            <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Member Spotlight</h2>
          </div>
        </div>
        <div className="flex items-center gap-1 mb-1">
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="p-2 rounded-full hover:bg-black/5 transition-colors text-black/30 hover:text-black"
            title={isPaused ? "Resume" : "Pause"}
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
          <button
            onClick={goPrev}
            className="p-2 rounded-full hover:bg-black/5 transition-colors text-black/30 hover:text-black"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={goNext}
            className="p-2 rounded-full hover:bg-black/5 transition-colors text-black/30 hover:text-black"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
        <div className="grid md:grid-cols-5">
          {/* Left: Profile Card */}
          <div className="md:col-span-2 bg-gradient-to-br from-[#12ccf7] via-[#bffa30] to-[#eb00b0] p-0.5">
            <div className="bg-white rounded-l-2xl md:rounded-r-none h-full p-6 sm:p-8 flex flex-col">
              <Link
                to={`/member/${member.user_email}`}
                className="flex flex-col items-center text-center flex-1"
              >
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#12ccf7] to-[#eb00b0] p-0.5 mb-4">
                  <div className="w-full h-full rounded-full bg-white overflow-hidden">
                    {member.headshot ? (
                      <img src={member.headshot} alt={member.full_name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl font-black text-black/20">
                        {member.full_name?.charAt(0)?.toUpperCase() || "?"}
                      </div>
                    )}
                  </div>
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight text-black mb-1">{member.full_name}</h3>
                {member.current_title && (
                  <p className="text-sm font-semibold text-black/60 mb-0.5">{member.current_title}</p>
                )}
                {member.current_employer && (
                  <p className="text-xs text-black/40 mb-3">{member.current_employer}</p>
                )}
                {member.location && (
                  <p className="text-xs text-black/30 mb-4">{member.location}</p>
                )}
              </Link>

              {/* Activity badges */}
              <div className="flex justify-center gap-3 mb-5">
                {activity.posts > 0 && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-black/50 bg-black/5 rounded-full px-3 py-1.5">
                    <MessageSquare className="w-3 h-3 text-[#12ccf7]" />
                    {activity.posts} post{activity.posts !== 1 ? "s" : ""}
                  </div>
                )}
                {activity.nominations > 0 && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-black/50 bg-black/5 rounded-full px-3 py-1.5">
                    <Award className="w-3 h-3 text-[#f59e0b]" />
                    {activity.nominations} nom{nominations !== 1 ? "s" : ""}
                  </div>
                )}
                {member.last_active_date && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-black/50 bg-black/5 rounded-full px-3 py-1.5">
                    <Clock className="w-3 h-3 text-[#bffa30]" />
                    {timeSince(member.last_active_date)}
                  </div>
                )}
              </div>

              {/* View Profile CTA */}
              <Link
                to={`/member/${member.user_email}`}
                className="w-full text-center py-2.5 rounded-lg bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-black/80 transition-colors"
              >
                View Full Profile
              </Link>
            </div>
          </div>

          {/* Right: Tags & Activity */}
          <div className="md:col-span-3 p-6 sm:p-8 flex flex-col justify-center">
            {/* Expertise Tags */}
            {member.expertise_tags?.length > 0 && (
              <div className="mb-6">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-[#144fd9] mb-3">Expertise</h4>
                <div className="flex flex-wrap gap-1.5">
                  {member.expertise_tags.map(tag => (
                    <span
                      key={tag}
                      className="inline-block bg-[#144fd9]/10 text-[#144fd9] border border-[#144fd9]/20 text-xs font-semibold px-3 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Interest Tags */}
            {member.interest_tags?.length > 0 && (
              <div className="mb-6">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-[#eb00b0] mb-3">Interests & Advocacy</h4>
                <div className="flex flex-wrap gap-1.5">
                  {member.interest_tags.map(tag => (
                    <span
                      key={tag}
                      className="inline-block bg-[#eb00b0]/10 text-[#eb00b0] border border-[#eb00b0]/20 text-xs font-semibold px-3 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Contributions */}
            <div>
              <h4 className="text-[10px] font-black uppercase tracking-widest text-black/30 mb-3">Recent Contributions</h4>
              {activity.posts === 0 && activity.nominations === 0 ? (
                <p className="text-sm text-black/30 italic">No recent public contributions yet.</p>
              ) : (
                <div className="space-y-2">
                  {activity.posts > 0 && (
                    <Link
                      to="/ActivityFeed"
                      className="flex items-center gap-3 p-3 rounded-lg bg-black/[0.02] hover:bg-[#12ccf7]/5 transition-colors group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-[#12ccf7]/10 flex items-center justify-center shrink-0">
                        <MessageSquare className="w-4 h-4 text-[#12ccf7]" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-black group-hover:text-[#12ccf7] transition-colors">
                          {activity.posts} community post{activity.posts !== 1 ? "s" : ""}
                        </p>
                        <p className="text-[11px] text-black/30">Shared in the activity feed</p>
                      </div>
                    </Link>
                  )}
                  {activity.nominations > 0 && (
                    <Link
                      to="/Awards"
                      className="flex items-center gap-3 p-3 rounded-lg bg-black/[0.02] hover:bg-[#f59e0b]/5 transition-colors group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-[#f59e0b]/10 flex items-center justify-center shrink-0">
                        <Award className="w-4 h-4 text-[#f59e0b]" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-black group-hover:text-[#f59e0b] transition-colors">
                          {activity.nominations} award nomination{activity.nominations !== 1 ? "s" : ""}
                        </p>
                        <p className="text-[11px] text-black/30">Participated in awards</p>
                      </div>
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Dots */}
      {activeProfiles.length > 1 && (
        <div className="flex justify-center gap-2 mt-5">
          {activeProfiles.slice(0, 8).map((_, idx) => (
            <button
              key={idx}
              onClick={() => goTo(idx)}
              className={`w-2 h-2 rounded-full transition-all ${
                idx === currentIndex
                  ? "bg-black w-6"
                  : "bg-black/15 hover:bg-black/30"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}