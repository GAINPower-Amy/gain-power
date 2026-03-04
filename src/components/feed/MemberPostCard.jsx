import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { formatDistanceToNow } from "date-fns";

export default function MemberPostCard({ post, currentUser }) {
  const isOwn = currentUser?.email === post.author_email;

  return (
    <div className="border border-black/8 rounded-2xl p-5 hover:border-black/15 transition-all">
      <div className="flex items-start gap-3">
        <Link to={createPageUrl("MemberProfileView") + `?email=${post.author_email}`}>
          <div className="w-9 h-9 rounded-full bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
            {post.author_headshot
              ? <img src={post.author_headshot} alt={post.author_name} className="w-full h-full object-cover" />
              : <span className="text-sm font-bold text-black/20">{post.author_name?.[0]}</span>}
          </div>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-semibold text-sm">{post.author_name}</span>
            <span className="text-[10px] text-black/30">
              {post.published_at ? formatDistanceToNow(new Date(post.published_at), { addSuffix: true }) : ""}
            </span>
          </div>
          <p className="text-sm text-black/70 mt-1 leading-relaxed whitespace-pre-line">{post.body}</p>
          {post.featured_image && (
            <img src={post.featured_image} alt="" className="mt-3 rounded-xl w-full object-cover max-h-80" />
          )}
          {post.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {post.tags.map((t) => <span key={t} className="text-[10px] text-black/30">#{t}</span>)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}