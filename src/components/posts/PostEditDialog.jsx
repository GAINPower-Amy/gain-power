import { useState, useEffect } from "react";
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

export default function PostEditDialog({ post, open, onOpenChange }) {
  const [body, setBody] = useState(post?.body || "");
  const [featuredImage, setFeaturedImage] = useState(post?.featured_image || "");
  const [tagsStr, setTagsStr] = useState((post?.tags || []).join(", "));
  const queryClient = useQueryClient();

  useEffect(() => {
    if (open) {
      setBody(post?.body || "");
      setFeaturedImage(post?.featured_image || "");
      setTagsStr((post?.tags || []).join(", "));
    }
  }, [open, post]);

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
      onOpenChange(false);
    },
  });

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
          <div>
            <label className="text-sm font-medium text-black/70">Featured Image URL</label>
            <input
              type="url"
              className="w-full mt-1.5 p-2.5 border border-black/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#12ccf7]"
              value={featuredImage}
              onChange={(e) => setFeaturedImage(e.target.value)}
              placeholder="https://..."
            />
            {featuredImage && (
              <img
                src={featuredImage}
                alt="Preview"
                className="mt-2 w-full h-40 object-cover rounded-xl border border-black/5"
                onError={(e) => { e.target.style.display = "none"; }}
              />
            )}
          </div>
          <div>
            <label className="text-sm font-medium text-black/70">Tags (comma-separated)</label>
            <input
              className="w-full mt-1.5 p-2.5 border border-black/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#12ccf7]"
              value={tagsStr}
              onChange={(e) => setTagsStr(e.target.value)}
              placeholder="organizing, campaigns, progress"
            />
          </div>
        </div>
        <DialogFooter>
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
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}