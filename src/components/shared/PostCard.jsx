import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { Clock, Building2 } from "lucide-react";
import moment from "moment";

export default function PostCard({ post }) {
  return (
    <Link
      to={createPageUrl("PostDetail") + (post.slug ? `?slug=${post.slug}` : `?id=${post.id}`)}
      className="group block bg-white border border-black/8 rounded-xl overflow-hidden hover:border-black/20 hover:shadow-md transition-all duration-300"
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
        <h3 className="font-semibold text-sm group-hover:text-[#144fd9] transition-colors line-clamp-2">
          {post.title}
        </h3>
        <div className="flex items-center gap-3 mt-3">
          {post.org_name && (
            <span className="flex items-center gap-1 text-[10px] text-black/40">
              <Building2 className="w-3 h-3" />
              {post.org_name}
            </span>
          )}
          {post.published_at && (
            <span className="flex items-center gap-1 text-[10px] text-black/40">
              <Clock className="w-3 h-3" />
              {moment(post.published_at).fromNow()}
            </span>
          )}
        </div>
        {post.tags?.length > 0 && (
          <div className="flex gap-1.5 mt-3 flex-wrap">
            {post.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-[10px] bg-black/5 px-2 py-0.5 rounded-full text-black/50">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}