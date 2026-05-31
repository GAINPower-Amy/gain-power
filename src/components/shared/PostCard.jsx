import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { Clock, Building2, Zap } from "lucide-react";
import moment from "moment";
import SaveButton from "./SaveButton";
import ReportModal from "./ReportModal";

export default function PostCard({ post }) {
  const postUrl = createPageUrl("PostDetail") + (post.slug ? `?slug=${post.slug}` : `?id=${post.id}`);
  const isBoosted = post.boosted_until && new Date(post.boosted_until) > new Date();
  
  return (
    <Link
      to={postUrl}
      className={`group block bg-white border ${isBoosted ? 'border-amber-400 shadow-md ring-2 ring-amber-400/20' : 'border-black/8'} rounded-xl overflow-hidden hover:border-black/20 hover:shadow-md transition-all duration-300`}
    >
      {post.featured_image && (
        <div className="h-40 overflow-hidden">
          <img
            src={post.featured_image}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
      )}
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-sm group-hover:text-[#144fd9] transition-colors line-clamp-2">
            {isBoosted && <Zap className="w-3 h-3 inline mr-1 text-amber-500 fill-amber-500" />}
            {post.title}
          </h3>
          <SaveButton
            contentType="post"
            contentId={post.id}
            title={post.title}
            image={post.featured_image}
            link={postUrl}
            meta={post.org_name}
          />
        </div>
        <div className="flex items-center gap-3 mt-3">
          {post.tags?.includes("ai_generated") ? (
            <span className="flex items-center gap-1 text-[10px] bg-[#12ccf7]/15 text-[#12ccf7] px-2 py-0.5 rounded-full font-bold">
              ✨ AI Generated
            </span>
          ) : post.org_name ? (
            <span className="flex items-center gap-1 text-[10px] text-black/40">
              <Building2 className="w-3 h-3" />
              {post.org_name}
            </span>
          ) : post.author_name ? (
            <span className="flex items-center gap-1 text-[10px] text-black/40">
              {post.author_name}
            </span>
          ) : null}
          {post.published_at && (
            <span className="flex items-center gap-1 text-[10px] text-black/40">
              <Clock className="w-3 h-3" />
              {moment(post.published_at).fromNow()}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between mt-3">
          {post.tags?.length > 0 ? (
            <div className="flex gap-1.5 flex-wrap">
              {post.tags.slice(0, 3).map((tag) => (
                <span key={tag} className="text-[10px] bg-black/5 px-2 py-0.5 rounded-full text-black/50">
                  {tag}
                </span>
              ))}
            </div>
          ) : <div />}
          <div onClick={(e) => e.preventDefault()}>
            <ReportModal contentType="post" contentId={post.id} contentName={post.title} />
          </div>
        </div>
      </div>
    </Link>
  );
}