import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams, useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft, Clock, Building2, FileText } from "lucide-react";
import moment from "moment";
import MarkdownWithMentions from "../components/shared/MarkdownWithMentions";

import PageMeta from "../components/shared/PageMeta";
import CommentsThread from "../components/feed/CommentsThread";
import ShareButton from "../components/shared/ShareButton";
import PostReactions from "../components/posts/PostReactions";
import LinkPreview from "../components/posts/LinkPreview";
import PostEditDialog, { getMediaType } from "../components/posts/PostEditDialog";
import { publicList, isRecordId } from "@/lib/publicContent";
import { Pencil, Zap } from "lucide-react";
import { toast } from "sonner";

export default function PostDetail() {
  const { id: paramId } = useParams();
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const postId = paramId || urlParams.get("id");
  const postSlug = urlParams.get("slug");
  const postType = urlParams.get("type"); // "member" → fetch from MemberPost
  const [currentUser, setCurrentUser] = useState(null);
  const [myProfile, setMyProfile] = useState(null);
  const [showEdit, setShowEdit] = useState(false);
  const [boosting, setBoosting] = useState(false);

  const resolvedPostType = postType === "member" ? "member" : "org_post";

  useEffect(() => {
    base44.auth.me().then(async (me) => {
      setCurrentUser(me);
      const mine = await base44.functions.invoke('getMyMemberProfile', {});
      const mp = (mine?.data || mine)?.profile ? [(mine?.data || mine).profile] : [];
      setMyProfile(mp[0] || null);
    }).catch(() => {});
  }, []);

  const { data: post, isLoading, refetch } = useQuery({
    queryKey: ["post", postId || postSlug, postType],
    queryFn: async () => {
      // Member posts are a separate entity (MemberPost) not in the public-content
      // whitelist, so we go through the authenticated SDK (home feed requires login).
      if (postType === "member" && isRecordId(postId)) {
        const r = await base44.entities.MemberPost.filter({ id: postId });
        return r[0];
      }
      const filter = postSlug ? { slug: postSlug } : null;
      // Public pipe first — works for logged-out visitors (published posts only)
      let r = filter ? await publicList("Post", filter) : [];
      if (!r.length && postId) {
        r = await publicList("Post", { slug: postId });
        if (!r.length && isRecordId(postId)) r = await publicList("Post", { id: postId });
      }
      // Fallback for owners/admins previewing drafts (RLS allows their own records)
      if (!r.length) {
        let d = filter ? await base44.entities.Post.filter(filter) : [];
        if (!d.length && postId) {
          d = await base44.entities.Post.filter({ slug: postId });
          if (!d.length && isRecordId(postId)) d = await base44.entities.Post.filter({ id: postId });
        }
        r = d;
      }
      return r[0];
    },
    enabled: !!(postId || postSlug),
  });

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-20"><div className="animate-pulse space-y-4"><div className="h-8 bg-black/5 rounded w-1/2" /><div className="h-64 bg-black/5 rounded" /></div></div>;
  if (!post) return <div className="max-w-3xl mx-auto px-4 py-20 text-center"><FileText className="w-12 h-12 text-black/10 mx-auto" /><p className="mt-4 text-black/40">Post not found.</p></div>;

  const canEdit = postType === "member" && (post.author_email === currentUser?.email || currentUser?.role === "admin");
  const isBoosted = !!post.boosted_until && new Date(post.boosted_until) > new Date();

  // Paid boost: one boost credit lifts the post to the top of the activity feed.
  const handleBoost = async () => {
    setBoosting(true);
    try {
      const res = await base44.functions.invoke("boostMemberPost", { post_id: post.id });
      const d = res?.data || {};
      if (d.ok) {
        toast.success(`Boosted to the top of the feed until ${moment(d.boosted_until).format("MMM D")}`);
        refetch();
      } else if (d.reason === "no_credits") {
        toast.error("You need a boost credit to boost this post.", {
          action: { label: "Buy credits", onClick: () => navigate("/MyCredits") },
        });
      } else if (d.reason === "not_live") {
        toast.error("Only published posts can be boosted.");
      } else {
        toast.error(d.error || "Could not boost this post");
      }
    } catch (e) {
      toast.error("Could not boost this post");
    } finally {
      setBoosting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <PageMeta
        title={`${post.title || post.author_name}${post.org_name ? ` — ${post.org_name}` : ""}`}
        description={post.body ? post.body.replace(/[#*>\-`]/g, "").slice(0, 200) : "Read on GAIN Power."}
        image={post.share_image || post.featured_image}
        imageAlt={post.share_image_alt || post.title || post.author_name}
      />
      <Link to={createPageUrl("Posts")} className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Posts
      </Link>

      {post.featured_image && (() => {
        const mt = getMediaType(post.featured_image);
        return (
          <div className="rounded-2xl overflow-hidden mb-8 bg-black/5">
            {mt === "video" ? (
              <video src={post.featured_image} controls className="w-full h-auto" />
            ) : mt === "document" ? (
              <div className="flex items-center gap-3 p-4">
                <FileText className="w-8 h-8 text-black/50 shrink-0" />
                <a
                  href={post.featured_image}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-[#144fd9] underline truncate"
                >
                  {post.featured_image.split("/").pop() || "View document"}
                </a>
              </div>
            ) : (
              <img src={post.featured_image} alt={post.title} className="w-full h-auto" />
            )}
          </div>
        );
      })()}

      <h1 className="text-2xl md:text-3xl font-bold leading-tight">{post.title || post.author_name}</h1>

      <div className="flex items-center justify-between gap-4 mt-4 flex-wrap text-sm text-black/40">
        <div className="flex items-center gap-4 flex-wrap">
          {post.author_name && <span>By {post.author_name}</span>}
          {post.org_name && (
            <Link to={createPageUrl("OrgProfile") + `?id=${post.org_id}`} className="flex items-center gap-1 hover:text-[#144fd9]">
              <Building2 className="w-3 h-3" /> {post.org_name}
            </Link>
          )}
          {post.published_at && (
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {moment(post.published_at).format("MMMM D, YYYY")}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {canEdit && (
            <button
              onClick={() => setShowEdit(true)}
              className="flex items-center gap-1.5 text-sm text-black/40 hover:text-black px-3 py-1.5 rounded-full hover:bg-black/5 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" /> Edit
            </button>
          )}
          {canEdit && (
            <button
              onClick={handleBoost}
              disabled={boosting}
              className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-full transition-colors disabled:opacity-50 ${isBoosted ? "text-amber-700 bg-amber-50" : "text-black/40 hover:text-black hover:bg-black/5"}`}
            >
              <Zap className="w-3.5 h-3.5" />
              {boosting ? "Boosting…" : isBoosted ? `Boosted until ${moment(post.boosted_until).format("MMM D")}` : "Boost post"}
            </button>
          )}
          <ShareButton className="rounded-full" title={post.title} url={`${window.location.origin}/functions/socialShare?type=post&id=${post.id}`} />
        </div>
      </div>

      {post.tags?.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-4">
          {post.tags.map((t) => (
            <Link
              key={t}
              to={`/Posts?tag=${encodeURIComponent(t)}`}
              className="text-xs text-[#144fd9] hover:text-[#0f3fb8] hover:underline font-medium"
            >
              #{t}
            </Link>
          ))}
        </div>
      )}

      {post.body && (
        <MarkdownWithMentions text={post.body} className="prose prose-sm max-w-none mt-8" />
      )}

      <LinkPreview body={post.body} />

      <div className="mt-8">
        <PostReactions
          postId={post.id}
          postType={resolvedPostType}
          currentUser={currentUser}
          currentUserProfile={myProfile}
        />
      </div>

      <div className="mt-12 border-t border-black/10 pt-8">
        <h2 className="text-sm font-semibold mb-4">Comments</h2>
        <CommentsThread
          postId={post.id}
          postType={resolvedPostType}
          currentUser={currentUser}
          currentUserProfile={myProfile}
        />
      </div>
      {canEdit && (
        <PostEditDialog
          post={post}
          open={showEdit}
          onOpenChange={setShowEdit}
          onDeleted={() => navigate(createPageUrl("Posts"))}
        />
      )}
    </div>
  );
}