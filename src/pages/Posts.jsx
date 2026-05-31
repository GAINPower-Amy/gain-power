import React, { useState, useMemo, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Search, X, FileText } from "lucide-react";
import PostCard from "../components/shared/PostCard";

export default function Posts() {
  useEffect(() => {
    base44.auth.isAuthenticated().then((auth) => { if (!auth) base44.auth.redirectToLogin(); });
  }, []);

  const urlParams = new URLSearchParams(window.location.search);
  const [search, setSearch] = useState(urlParams.get("tag") || "");

  const { data: allPosts = [], isLoading } = useQuery({
    queryKey: ["all-posts"],
    queryFn: () => base44.entities.Post.filter({ status: "published" }, "-published_at", 200),
  });

  const filtered = useMemo(() => {
    const pagePosts = allPosts.filter(p => p.tags?.some(t => t.toLowerCase() === "posts"));
    
    let filteredResults = pagePosts;
    if (search) {
      const q = search.toLowerCase();
      filteredResults = pagePosts.filter((p) => p.title?.toLowerCase().includes(q) || p.org_name?.toLowerCase().includes(q) || p.tags?.some((t) => t.toLowerCase().includes(q)));
    }
    
    return filteredResults.sort((a, b) => {
      const aBoosted = a.boosted_until && new Date(a.boosted_until) > new Date() ? 1 : 0;
      const bBoosted = b.boosted_until && new Date(b.boosted_until) > new Date() ? 1 : 0;
      if (aBoosted !== bBoosted) return bBoosted - aBoosted;
      return new Date(b.published_at || b.created_date) - new Date(a.published_at || a.created_date);
    });
  }, [allPosts, search]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Posts</h1>
        <p className="text-black/50 mt-2">News and updates from the community</p>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search posts..."
          className="w-full pl-11 pr-4 py-3 border border-black/10 rounded-xl text-sm focus:outline-none focus:border-black/30" />
        {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-black/30" /></button>}
      </div>

      <p className="text-xs text-black/40 mb-4">{filtered.length} post{filtered.length !== 1 ? "s" : ""}</p>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => <div key={i} className="h-48 bg-black/[0.02] border border-black/8 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20"><FileText className="w-12 h-12 text-black/10 mx-auto" /><p className="mt-4 text-black/40">No posts found.</p></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((post) => <PostCard key={post.id} post={post} />)}
        </div>
      )}
    </div>
  );
}