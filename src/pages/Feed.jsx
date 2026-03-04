import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Send, Image, X, Building2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import PostCard from "../components/shared/PostCard";
import MemberPostCard from "../components/feed/MemberPostCard";

export default function Feed() {
  const [user, setUser] = useState(null);
  const [myProfile, setMyProfile] = useState(null);
  const [postBody, setPostBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [showCompose, setShowCompose] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      const me = await base44.auth.me();
      setUser(me);
      const mp = await base44.entities.MemberProfile.filter({ user_email: me.email });
      setMyProfile(mp[0] || null);
    })();
  }, []);

  // Followed orgs
  const { data: orgFollows = [] } = useQuery({
    queryKey: ["org-follows-for-feed", user?.email],
    queryFn: () => base44.entities.OrgFollow.filter({ user_email: user.email, type: "follow" }),
    enabled: !!user,
  });

  // Followed members
  const { data: memberFollows = [] } = useQuery({
    queryKey: ["member-follows-for-feed", user?.email],
    queryFn: () => base44.entities.MemberFollow.filter({ follower_email: user.email }),
    enabled: !!user,
  });

  // Org posts from followed orgs
  const { data: orgPosts = [] } = useQuery({
    queryKey: ["feed-org-posts"],
    queryFn: () => base44.entities.Post.filter({ status: "published" }, "-published_at", 50),
    enabled: !!user,
  });

  // Member posts - published
  const { data: memberPosts = [] } = useQuery({
    queryKey: ["feed-member-posts"],
    queryFn: () => base44.entities.MemberPost.filter({ status: "published" }, "-published_at", 50),
    enabled: !!user,
  });

  const followedOrgIds = orgFollows.map((f) => f.org_id);
  const followedEmails = memberFollows.map((f) => f.following_email);

  // Combine and sort feed items
  const feedItems = useMemo(() => {
    const tagged = [
      ...orgPosts
        .filter((p) => followedOrgIds.includes(p.org_id) || followedOrgIds.length === 0)
        .map((p) => ({ ...p, _type: "org_post", _date: p.published_at || p.created_date })),
      ...memberPosts
        .filter((p) => followedEmails.includes(p.author_email) || followedEmails.length === 0)
        .map((p) => ({ ...p, _type: "member_post", _date: p.published_at || p.created_date })),
    ];
    return tagged.sort((a, b) => new Date(b._date) - new Date(a._date));
  }, [orgPosts, memberPosts, followedOrgIds, followedEmails]);

  const handlePost = async () => {
    if (!postBody.trim()) return;
    if (myProfile?.status !== "approved") {
      toast.error("Your profile must be approved to post");
      return;
    }
    setPosting(true);
    await base44.entities.MemberPost.create({
      author_email: user.email,
      author_name: user.full_name,
      author_headshot: myProfile?.headshot || "",
      body: postBody.trim(),
      status: "pending_approval",
    });
    setPostBody("");
    setShowCompose(false);
    toast.success("Post submitted for review!");
    queryClient.invalidateQueries({ queryKey: ["feed-member-posts"] });
    setPosting(false);
  };

  if (!user) return <div className="flex items-center justify-center min-h-[50vh]"><div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" /></div>;

  const isApproved = myProfile?.status === "approved";

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Feed</h1>
        <div className="flex gap-2 text-xs text-black/40">
          <span>{followedOrgIds.length} orgs</span>
          <span>·</span>
          <span>{followedEmails.length} people</span>
          <span>followed</span>
        </div>
      </div>

      {/* Compose */}
      {isApproved && (
        <div className="border border-black/10 rounded-2xl p-4 mb-6">
          {!showCompose ? (
            <button
              onClick={() => setShowCompose(true)}
              className="flex items-center gap-3 w-full text-left"
            >
              <div className="w-9 h-9 rounded-full bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
                {myProfile?.headshot
                  ? <img src={myProfile.headshot} className="w-full h-full object-cover" />
                  : <span className="text-sm font-bold text-black/20">{user.full_name?.[0]}</span>}
              </div>
              <span className="text-sm text-black/30 flex-1 py-2 px-3 bg-black/[0.02] rounded-full">Share something with the community...</span>
            </button>
          ) : (
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
                  {myProfile?.headshot
                    ? <img src={myProfile.headshot} className="w-full h-full object-cover" />
                    : <span className="text-sm font-bold text-black/20">{user.full_name?.[0]}</span>}
                </div>
                <Textarea
                  value={postBody}
                  onChange={(e) => setPostBody(e.target.value)}
                  placeholder="What's on your mind?"
                  rows={4}
                  autoFocus
                  className="flex-1 border-0 p-0 resize-none focus-visible:ring-0 text-sm"
                />
              </div>
              <div className="flex items-center justify-between border-t border-black/10 pt-3">
                <p className="text-[10px] text-black/30">Posts are reviewed before publishing</p>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => { setShowCompose(false); setPostBody(""); }} className="rounded-full text-xs">Cancel</Button>
                  <Button size="sm" onClick={handlePost} disabled={posting || !postBody.trim()} className="bg-black text-white rounded-full text-xs">
                    <Send className="w-3 h-3 mr-1.5" /> {posting ? "Submitting..." : "Submit"}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {!isApproved && myProfile && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 text-sm text-yellow-800">
          Your profile is pending approval. Once approved, you'll be able to post and see the full community feed.
        </div>
      )}

      {!myProfile && (
        <div className="bg-black/[0.02] border border-black/10 rounded-xl p-5 mb-6 text-center">
          <p className="text-sm text-black/50 mb-3">Create a member profile to post and follow people.</p>
          <Link to={createPageUrl("MemberProfileEdit")}>
            <Button size="sm" className="bg-black text-white rounded-full">Create Profile</Button>
          </Link>
        </div>
      )}

      {/* Feed */}
      {feedItems.length === 0 ? (
        <div className="text-center py-20 text-black/30">
          <p className="mb-2">No posts yet.</p>
          <p className="text-xs">Follow organizations and people to see their posts here.</p>
          <div className="flex gap-3 justify-center mt-4">
            <Link to={createPageUrl("Directory")}><Button variant="outline" size="sm" className="rounded-full"><Building2 className="w-3 h-3 mr-1.5" /> Browse Orgs</Button></Link>
            <Link to={createPageUrl("People")}><Button variant="outline" size="sm" className="rounded-full"><Users className="w-3 h-3 mr-1.5" /> Browse People</Button></Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {feedItems.map((item) =>
            item._type === "org_post"
              ? <PostCard key={`org-${item.id}`} post={item} />
              : <MemberPostCard key={`member-${item.id}`} post={item} currentUser={user} />
          )}
        </div>
      )}
    </div>
  );
}