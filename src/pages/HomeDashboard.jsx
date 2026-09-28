import React, { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import QuickPostComposer from "@/components/feed/QuickPostComposer";
import MemberPostCard from "@/components/feed/MemberPostCard";
import PromotedFeedCard from "@/components/feed/PromotedFeedCard";
import FeedLeftSidebar from "@/components/home/FeedLeftSidebar";
import FeedRightSidebar from "@/components/home/FeedRightSidebar";
import { Link } from "react-router-dom";
import { PenSquare, TrendingUp } from "lucide-react";

/**
 * LinkedIn-style logged-in home dashboard.
 * Three columns: profile/analytics rail, composer + posts feed, jobs + orgs rail.
 */
export default function HomeDashboard() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [prefillText, setPrefillText] = useState("");
  const queryClient = useQueryClient();

  useEffect(() => {
    (async () => {
      const me = await base44.auth.me();
      setUser(me);
      try {
        const r = await base44.functions.invoke("getMyMemberProfile", {});
        setProfile((r?.data || r)?.profile || null);
      } catch {
        /* profile optional */
      }
    })();
  }, []);

  const { data: posts = [] } = useQuery({
    queryKey: ["home-feed-posts"],
    queryFn: () => base44.entities.MemberPost.filter({ status: "published" }, "-published_at", 30),
    enabled: !!user,
    staleTime: 30000,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["home-feed-posts"] });

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_300px] gap-6 items-start">
        {/* Left rail */}
        <FeedLeftSidebar user={user} profile={profile} />

        {/* Center feed */}
        <main className="space-y-4 min-w-0">
          {/* Composer */}
          <div className="rounded-2xl border border-black/10 bg-white p-4">
            <QuickPostComposer
              user={user}
              prefillText={prefillText}
              onPostCreated={() => {
                setPrefillText("");
                refresh();
              }}
            />
          </div>

          {/* Feed header */}
          <div className="flex items-center gap-2 px-1">
            <TrendingUp className="w-4 h-4 text-black/40" />
            <span className="text-xs font-black tracking-[0.15em] uppercase text-black/50">Your Feed</span>
            <span className="text-[11px] text-black/30 ml-auto">Sort by: Recent</span>
          </div>

          {/* Posts */}
          {posts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-black/15 bg-white p-10 text-center">
              <PenSquare className="w-8 h-8 text-black/20 mx-auto mb-3" />
              <p className="font-bold text-sm text-black/60 mb-1">Nothing in your feed yet</p>
              <p className="text-xs text-black/40 mb-4">Be the first to share something with the community.</p>
              <button onClick={() => setPrefillText("")} className="text-xs font-bold text-[#144fd9] hover:underline">
                Start a post →
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post, i) => (
                <React.Fragment key={post.id}>
                  <MemberPostCard post={post} currentUser={user} />
                  {(i + 1) % 4 === 0 && <PromotedFeedCard index={Math.floor((i + 1) / 4)} />}
                </React.Fragment>
              ))}
            </div>
          )}

          <div className="text-center py-4">
            <Link to="/ActivityFeed" className="text-xs font-semibold text-[#144fd9] hover:underline">
              See more in What's Happening →
            </Link>
          </div>
        </main>

        {/* Right rail */}
        <FeedRightSidebar />
      </div>
    </div>
  );
}