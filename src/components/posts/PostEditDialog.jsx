import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Upload,
  Trash2,
  X,
  Image as ImageIcon,
  Video as VideoIcon,
  FileText,
  Loader2,
} from "lucide-react";

const IMAGE_EXTS = ["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp", "avif"];
const VIDEO_EXTS = ["mp4", "webm", "ogg", "mov", "avi", "mkv", "m4v"];

export function getMediaType(url) {
  if (!url) return null;
  const ext = url.split(".").pop()?.toLowerCase().split("?")[0];
  if (IMAGE_EXTS.includes(ext)) return "image";
  if (VIDEO_EXTS.includes(ext)) return "video";
  return "document";
}

export default function PostEditDialog({ post, open, onOpenChange, onDeleted }) {
  const [body, setBody] = useState(post?.body || "");
  const [featuredImage, setFeaturedImage] = useState(post?.featured_image || "");
  const [tagsStr, setTagsStr] = useState((post?.tags || []).join(", "));
  const [uploading, setUploading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setBody(post?.body || "");
      setFeaturedImage(post?.featured_image || "");
      setTagsStr((post?.tags || []).join(", "));
      setConfirmDelete(false);
    }
  }, [open, post]);

  const uploadFile = async (file) => {
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setFeaturedImage(file_url);
    } catch {
      /* ignore — URL field still available */
    } finally {
      setUploading(false);
    }
  };

  const save = useMutation({
    mutationFn: async () => {
      const tags = tagsStr
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      await base44.entities.MemberPost.update(post.id, {
        body: body.trim(),
        featured_image: featuredImage.trim() || null,
        tags,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["post"] });
      queryClient.invalidateQueries({ queryKey: ["activityFeed"] });
      onOpenChange(false);
    },
  });

  const deletePost = useMutation({
    mutationFn: async () => {
      await base44.entities.MemberPost.delete(post.id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["post"] });
      queryClient.invalidateQueries({ queryKey: ["activityFeed"] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      onOpenChange(false);
      onDeleted?.();
    },
  });

  const mediaType = getMediaType(featuredImage);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Post</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div>
            <label className="text-sm font-medium text-black/70">Post Body</label>
            <textarea
              className="w-full mt-1.5 min-h-[220px] p-3 border border-black/10 rounded-xl text-sm resize-y focus:outline-none focus:ring-2 focus:ring-[#12ccf7] leading-relaxed"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>

          {/* Media upload */}
          <div>
            <label className="text-sm font-medium text-black/70">Featured Media</label>

            {featuredImage && !uploading ? (
              <div className="relative mt-1.5 rounded-xl overflow-hidden border border-black/10 bg-black/5">
                {mediaType === "image" && (
                  <img
                    src={featuredImage}
                    alt="Preview"
                    className="w-full max-h-72 object-contain"
                    onError={(e) => { e.target.style.opacity = 0.3; }}
                  />
                )}
                {mediaType === "video" && (
                  <video src={featuredImage} controls className="w-full max-h-72" />
                )}
                {mediaType === "document" && (
                  <a
                    href={featuredImage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 hover:bg-black/5 transition-colors"
                  >
                    <div className="p-2 bg-black/5 rounded-lg">
                      <FileText className="w-6 h-6 text-black/60" />
                    </div>
                    <span className="text-sm text-[#144fd9] truncate underline">
                      {featuredImage.split("/").pop() || "View document"}
                    </span>
                  </a>
                )}
                <button
                  onClick={() => setFeaturedImage("")}
                  className="absolute top-2 right-2 p-1.5 bg-black/60 text-white rounded-full hover:bg-black/80 transition-colors"
                  aria-label="Remove media"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-full mt-1.5 flex flex-col items-center justify-center gap-2 py-8 border-2 border-dashed border-black/15 rounded-xl text-sm text-black/50 hover:border-[#12ccf7] hover:text-[#12ccf7] hover:bg-[#12ccf7]/5 transition-all disabled:opacity-60"
              >
                {uploading ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <Upload className="w-6 h-6" />
                )}
                <span className="font-medium">
                  {uploading ? "Uploading..." : "Upload image, video, or document"}
                </span>
                <div className="flex items-center gap-3 text-xs text-black/30">
                  <span className="flex items-center gap-1"><ImageIcon className="w-3 h-3" /> Image</span>
                  <span className="flex items-center gap-1"><VideoIcon className="w-3 h-3" /> Video</span>
                  <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> PDF</span>
                </div>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*,.pdf,.doc,.docx,.txt,.md"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) uploadFile(f);
                e.target.value = "";
              }}
            />

            {/* URL fallback */}
            <input
              type="url"
              className="w-full mt-2 p-2.5 border border-black/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#12ccf7]"
              value={featuredImage}
              onChange={(e) => setFeaturedImage(e.target.value)}
              placeholder="Or paste a media URL..."
            />
          </div>

          <div>
            <label className="text-sm font-medium text-black/70">Hashtags (comma-separated)</label>
            <input
              className="w-full mt-1.5 p-2.5 border border-black/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#12ccf7]"
              value={tagsStr}
              onChange={(e) => setTagsStr(e.target.value)}
              placeholder="#organizing, #campaigns, #progress"
            />
          </div>
        </div>

        <DialogFooter className="sm:justify-between">
          {confirmDelete ? (
            <>
              <span className="text-sm text-red-600 font-medium hidden sm:inline">
                Delete this post permanently?
              </span>
              <div className="flex gap-2 ml-auto">
                <Button variant="outline" onClick={() => setConfirmDelete(false)}>
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => deletePost.mutate()}
                  disabled={deletePost.isPending}
                >
                  {deletePost.isPending ? "Deleting..." : "Delete Post"}
                </Button>
              </div>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 className="w-4 h-4" /> Delete
              </Button>
              <div className="flex gap-2 ml-auto">
                <Button variant="outline" onClick={() => onOpenChange(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={() => save.mutate()}
                  disabled={save.isPending || !body.trim()}
                  className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90"
                >
                  {save.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}