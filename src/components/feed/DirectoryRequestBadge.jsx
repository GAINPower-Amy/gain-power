import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { BookmarkPlus, CheckCircle2, XCircle, Loader2 } from "lucide-react";

const TYPE_LABELS = {
  article: "Article",
  resource: "Resource",
  tool: "Tool",
};

// Private badge + toggle — only rendered for the post author or admins/moderators.
// Other feed readers never see this.
export default function DirectoryRequestBadge({ post, currentUser, isAdmin }) {
  const isOwn = currentUser?.email === post.author_email;
  const canSee = isOwn || isAdmin || currentUser?.role === "moderator";
  const [status, setStatus] = useState(post.directory_request_status || "none");
  const [type, setType] = useState(post.directory_request_type || "article");
  const [busy, setBusy] = useState(false);

  if (!canSee) return null;

  const requested = status === "requested" || status === "promoted" || status === "declined";

  const request = async () => {
    setBusy(true);
    try {
      await base44.entities.MemberPost.update(post.id, {
        directory_request_type: type,
        directory_request_status: "requested",
      });
      setStatus("requested");
    } finally {
      setBusy(false);
    }
  };

  const cancel = async () => {
    setBusy(true);
    try {
      await base44.entities.MemberPost.update(post.id, {
        directory_request_type: "none",
        directory_request_status: "none",
      });
      setStatus("none");
      setType("article");
    } finally {
      setBusy(false);
    }
  };

  if (status === "promoted") {
    return (
      <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-green-700 bg-green-50 border border-green-200 rounded-full px-2.5 py-1">
        <CheckCircle2 className="w-3 h-3" /> Added to directory
      </div>
    );
  }

  if (status === "declined") {
    return (
      <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-red-600 bg-red-50 border border-red-200 rounded-full px-2.5 py-1">
        <XCircle className="w-3 h-3" /> Directory request declined
      </div>
    );
  }

  if (status === "requested") {
    return (
      <div className="inline-flex items-center gap-2 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2.5 py-1">
        <Loader2 className="w-3 h-3" /> Directory request sent ({TYPE_LABELS[type] || "Article"})
        <button onClick={cancel} disabled={busy} className="underline hover:text-amber-900 disabled:opacity-50">cancel</button>
      </div>
    );
  }

  // Not yet requested — show the private toggle
  return (
    <div className="inline-flex items-center gap-2 text-[11px]">
      <BookmarkPlus className="w-3.5 h-3.5 text-black/30" />
      <select
        value={type}
        onChange={(e) => setType(e.target.value)}
        disabled={busy}
        className="text-[11px] border border-black/10 rounded-full px-2 py-0.5 bg-white text-black/60"
      >
        <option value="article">Article</option>
        <option value="resource">Resource</option>
        <option value="tool">Tool</option>
      </select>
      <button
        onClick={request}
        disabled={busy}
        className="font-semibold text-black/50 hover:text-black underline disabled:opacity-50"
      >
        Request to add to directory
      </button>
    </div>
  );
}