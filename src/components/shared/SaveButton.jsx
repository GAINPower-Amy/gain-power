import { useState, useEffect } from "react";
import { Bookmark } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function SaveButton({ contentType, contentId, title, image, link, meta, className = "" }) {
  const [saved, setSaved] = useState(false);
  const [bookmarkId, setBookmarkId] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(async (me) => {
      setUser(me);
      const existing = await base44.entities.Bookmark.filter({ user_email: me.email, content_id: contentId });
      if (existing[0]) { setSaved(true); setBookmarkId(existing[0].id); }
    }).catch(() => {});
  }, [contentId]);

  const toggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return base44.auth.redirectToLogin();
    if (saved && bookmarkId) {
      await base44.entities.Bookmark.delete(bookmarkId);
      setSaved(false);
      setBookmarkId(null);
    } else {
      const created = await base44.entities.Bookmark.create({
        user_email: user.email,
        content_type: contentType,
        content_id: contentId,
        title,
        image,
        link,
        meta,
      });
      setSaved(true);
      setBookmarkId(created.id);
    }
  };

  return (
    <button
      onClick={toggle}
      title={saved ? "Remove bookmark" : "Save for later"}
      className={`p-1.5 rounded-full transition-all ${
        saved
          ? "text-black bg-[#bffa30]"
          : "text-black border border-black/15 bg-white hover:bg-black/5"
      } ${className}`}
    >
      <Bookmark className={`w-3.5 h-3.5 ${saved ? "fill-current" : ""}`} />
    </button>
  );
}