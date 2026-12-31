import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import QuickPostComposer from "@/components/feed/QuickPostComposer";
import DailyPrompt from "@/components/feed/DailyPrompt";
import RecommendedForYou from "@/components/feed/RecommendedForYou";
import PromotedFeedCard from "@/components/feed/PromotedFeedCard";
import { BiteCard, TickerItem } from "@/components/feed/FeedCards";
import FeedLeftSidebar from "@/components/home/FeedLeftSidebar";
import FeedRightSidebar from "@/components/home/FeedRightSidebar";
import NewsletterWidget from "@/components/feed/NewsletterWidget";
import MpxCard from "@/components/home/MpxCard";
import MovementMomentStrip from "@/components/home/MovementMomentStrip";
import TalentTransitionCard from "@/components/home/TalentTransitionCard";
import { Link } from "react-router-dom";
import { useActivityFeed, FILTERS } from "@/hooks/useActivityFeed";
import { Zap, ArrowRight } from "lucide-react";

/**
 * Merged logged-in home: the activity feed lives inside the three-column
 * LinkedIn-style shell. Center = composer + prompts + filterable stream;
 * right rail = featured picks + jobs/orgs; left rail = profile.
 */
export default function HomeDashboard({ singleScroll = false }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    (async () => {
      let me = null;
      try {
        me = await base44.auth.me();
      } catch {
        /* a failed session lookup keeps the page up; it shows the loader instead */
      }
      setUser(me);
      if (!me) return;
      try {
        const r = await base44.functions.invoke("getMyMemberProfile", {});
        setProfile((r?.data || r)?.profile || null);
      } catch {
        /* profile optional */
      }
    })();
  }, []);

  const {
    filtered, filter, setFilter,
    rsvpedIds, handleRsvp,
    prefillText, setPrefillText, composerRef,
    queryClient,
  } = useActivityFeed(user);

  // Jobs have their own dedicated rail (Open Jobs), so the center column
  // shows community activity only — no overlap between the three sections.
  // Exception: when the user explicitly selects the Jobs tab, show jobs here.
  const centerItems = filter === "job"
    ? filtered
    : filtered.filter((i) => i._type !== "job");
  const ticker = centerItems.slice(0, 6);
  const moreCards = centerItems.slice(6, 12);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className={singleScroll ? "max-w-7xl mx-auto px-4 sm:px-6 py-4" : "max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6"}>
      {!singleScroll && <MovementMomentStrip />}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_300px] gap-6 items-start">
        {/* Left rail */}
        <FeedLeftSidebar user={user} profile={profile} singleScroll={singleScroll} />

        {/* Center feed */}
        <main className="space-y-4 min-w-0">
          {/* Composer */}
          <div className="rounded-xl border border-black/10 bg-white p-4 transition-all hover:border-black/20">
            <QuickPostComposer
              user={user}
              prefillText={prefillText}
              onPostCreated={() => {
                setPrefillText("");
                queryClient.invalidateQueries({ queryKey: ["activity-mposts"] });
              }}
            />
          </div>

          {/* Daily prompt */}
          <DailyPrompt
            onUsePrompt={(text) => {
              setPrefillText(text);
              setTimeout(() => composerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
            }}
          />

          {/* Filter tabs */}
          <div className="flex gap-0 flex-wrap border-b border-black/8 pb-1">
            {FILTERS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-3 py-2 text-[11px] font-bold tracking-wide transition-all border-b-2 -mb-px ${
                  filter === key ? "border-black text-black" : "border-transparent text-black/35 hover:text-black"
                }`}
              >
                {label.toUpperCase()}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-20 text-black/25">
              <p className="text-lg font-bold mb-1">Nothing here yet</p>
              <p className="text-sm">Check back soon or try a different filter</p>
            </div>
          ) : (
            <>
              {/* Personalized recommendations */}
              <RecommendedForYou user={user} />

              {/* Quick Scan ticker */}
              {ticker.length > 0 && (
                <div className="rounded-xl border border-black/10 bg-white overflow-hidden">
                  <div className="bg-gradient-to-r from-black to-zinc-900 px-5 py-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[#12ccf7]">
                        <Zap className="w-3 h-3 text-black" />
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-[11px] font-black tracking-[0.18em] text-white">QUICK SCAN</span>
                        <span className="text-[9px] text-white/40 hidden sm:inline">latest from your feed</span>
                      </div>
                    </div>
                    <Link to="/ActivityFeed" className="text-[10px] font-semibold text-white/50 hover:text-white transition-colors flex items-center gap-1">
                      See all <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                  <div>
                    {ticker.map((item) => (
                      <TickerItem key={`${item._type}-${item.id}`} item={item} />
                    ))}
                  </div>
                </div>
              )}

              {/* More stories */}
              {moreCards.length > 0 && (
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-[10px] font-black tracking-[0.25em] text-black/30">MORE FROM THE FEED</span>
                    <div className="flex-1 h-px bg-black/8" />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {moreCards.map((item, i) => (
                      <React.Fragment key={`${item._type}-${item.id}`}>
                        <BiteCard item={item} user={user} onRsvp={handleRsvp} rsvpedIds={rsvpedIds} />
                        {(i + 1) % 3 === 0 && <PromotedFeedCard index={Math.floor((i + 1) / 3)} />}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </main>

        {/* Right rail: MPX + Talent in Transition, then jobs and featured organizations */}
        <aside className="space-y-4">
          <FeedRightSidebar />
          <NewsletterWidget />
          <TalentTransitionCard />
          <MpxCard />
        </aside>
      </div>
    </div>
  );
}