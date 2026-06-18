import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { MessageSquare, ArrowRight, Sparkles } from "lucide-react";

function timeAgo(date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function TrendingConversations() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const latest = await base44.entities.MemberPost.filter(
          { status: "published" },
          "-published_at",
          6
        );
        setPosts(latest);
      } catch (e) {
        // silently handle
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="animate-pulse space-y-3">
          <div className="h-5 bg-black/5 rounded w-48" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-black/5 rounded-xl" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (posts.length === 0) return null;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex items-end justify-between mb-6 border-b-4 border-black pb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#eb00b0]" />
          <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Community Voices</h2>
        </div>
        <Link
          to="/ActivityFeed"
          className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors mb-1 shrink-0"
        >
          View Feed <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {posts.map((post) => (
          <Link
            key={post.id}
            to={`/PostDetail?id=${post.id}&type=member`}
            className="bg-white rounded-xl border border-black/10 p-5 hover:border-black/30 hover:shadow-md transition-all flex flex-col"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#12ccf7] to-[#bffa30] flex items-center justify-center text-white font-bold text-xs shrink-0 overflow-hidden">
                {post.author_headshot ? (
                  <img src={post.author_headshot} alt="" className="w-full h-full object-cover" />
                ) : (
                  (post.author_name || "?").charAt(0).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-black truncate">{post.author_name || "Member"}</p>
                <p className="text-[10px] text-black/35">{timeAgo(post.published_at || post.created_date)}</p>
              </div>
            </div>
            <p className="text-sm text-black/70 leading-relaxed line-clamp-3 flex-1">{post.body}</p>
            <div className="flex items-center gap-1 mt-3 pt-3 border-t border-black/5 text-[11px] text-black/30">
              <MessageSquare className="w-3 h-3" />
              <span>Join the conversation</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}