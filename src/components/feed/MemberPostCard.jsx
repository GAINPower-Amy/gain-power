import React, { useState, useEffect } from "react";
import { formatDistanceToNow } from "date-fns";
import { MessageCircle } from "lucide-react";
import SaveButton from "../shared/SaveButton";
import CommentsThread from "./CommentsThread";
import { base44 } from "@/api/base44Client";
import TextWithMentions from "../shared/TextWithMentions";
import ReportModal from "../shared/ReportModal";
import DirectoryRequestBadge from "./DirectoryRequestBadge";

export default function MemberPostCard({ post, currentUser }) {
  const isOwn = currentUser?.email === post.author_email;
  const isAdmin = currentUser?.role === "admin" || currentUser?.role === "moderator";
  const [showComments, setShowComments] = useState(false);
  const [myProfile, setMyProfile] = useState(null);

  useEffect(() => {
    if (currentUser?.email) {
      base44.functions.invoke('getMyMemberProfile', {})
        .then((r) => setMyProfile((r?.data || r)?.profile || null));
    }
  }, [currentUser?.email]);

  return (
    <div className="border border-black/8 rounded-2xl p-5 hover:border-black/15 transition-all">
      <div className="flex items-start gap-3">
        <div>
          <div className="w-9 h-9 rounded-full bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
            {post.author_headshot
              ? <img src={post.author_headshot} alt={post.author_name} className="w-full h-full object-cover" />
              : <span className="text-sm font-bold text-black/20">{post.author_name?.[0]}</span>}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-semibold text-sm">{post.author_name}</span>
            {post.boosted_until && new Date(post.boosted_until) > new Date() && (
              <span className="text-[9px] font-black uppercase tracking-[0.12em] px-1.5 py-0.5 rounded-full bg-[#12ccf7] text-black">Boosted</span>
            )}
            <span className="text-[10px] text-black/30">
              {post.published_at ? formatDistanceToNow(new Date(post.published_at), { addSuffix: true }) : ""}
            </span>
          </div>
          <p className="text-sm text-black/70 mt-1 leading-relaxed whitespace-pre-line"><TextWithMentions text={post.body} /></p>
          {post.featured_image && (
            <img src={post.featured_image} alt="" className="mt-3 rounded-xl w-full object-cover max-h-80" />
          )}
          {post.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {post.tags.map((t) => <span key={t} className="text-[10px] text-black/30">#{t}</span>)}
            </div>
          )}
          {(isOwn || isAdmin) && (
            <div className="mt-2">
              <DirectoryRequestBadge post={post} currentUser={currentUser} isAdmin={isAdmin} />
            </div>
          )}
          {post.status === "pending_approval" && (
            <div className="mt-3 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
              Held for review{post.moderation_reason ? `: ${post.moderation_reason}` : ""}.
            </div>
          )}
          <div className="flex items-center gap-3 mt-3">
          <button
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1.5 text-[11px] text-black/40 hover:text-black transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            {showComments ? "Hide comments" : "Comment"}
          </button>
          <SaveButton
            contentType="member_post"
            contentId={post.id}
            title={post.body?.slice(0, 80)}
            link={`/Feed`}
            meta={post.author_name}
          />
          {!isOwn && (
            <ReportModal
              contentType="member_post"
              contentId={post.id}
              contentName={post.body?.slice(0, 60)}
              contentPreview={post.body?.slice(0, 300)}
              user={currentUser}
            />
          )}
          </div>
          {showComments && (
            <CommentsThread
              postId={post.id}
              postType="member_post"
              currentUser={currentUser}
              currentUserProfile={myProfile}
            />
          )}
        </div>
      </div>
    </div>
  );
}