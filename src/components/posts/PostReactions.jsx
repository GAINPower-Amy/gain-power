import { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ThumbsUp, Heart, Sparkles } from "lucide-react";

const REACTIONS = [
  { type: "like", icon: ThumbsUp, label: "Like", activeClass: "bg-blue-50 text-blue-600 border-blue-200" },
  { type: "heart", icon: Heart, label: "Heart", activeClass: "bg-pink-50 text-pink-600 border-pink-200" },
  { type: "support", icon: Sparkles, label: "Support", activeClass: "bg-cyan-50 text-[#12ccf7] border-cyan-200" },
];

export default function PostReactions({ postId, postType, currentUser, currentUserProfile }) {
  const queryClient = useQueryClient();
  const qk = ["post-reactions", postId];

  const { data: reactions = [] } = useQuery({
    queryKey: qk,
    queryFn: () => base44.entities.PostReaction.filter({ post_id: postId }),
    enabled: !!postId,
  });

  // Live updates when other people react
  useEffect(() => {
    const unsub = base44.entities.PostReaction.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: qk });
    });
    return unsub;
  }, []);

  const myReaction = reactions.find((r) => r.user_email === currentUser?.email);

  const toggle = useMutation({
    mutationFn: async (type) => {
      if (!currentUser) { base44.auth.redirectToLogin(); return; }
      if (myReaction) {
        if (myReaction.reaction_type === type) {
          await base44.entities.PostReaction.delete(myReaction.id);
        } else {
          await base44.entities.PostReaction.update(myReaction.id, { reaction_type: type });
        }
      } else {
        await base44.entities.PostReaction.create({
          post_id: postId,
          post_type: postType,
          user_email: currentUser.email,
          user_name: currentUserProfile?.full_name || currentUser.full_name,
          user_headshot: currentUserProfile?.headshot || null,
          reaction_type: type,
        });
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: qk }),
  });

  const totalCount = reactions.length;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {REACTIONS.map(({ type, icon: Icon, label, activeClass }) => {
        const count = reactions.filter((r) => r.reaction_type === type).length;
        const active = myReaction?.reaction_type === type;
        const names = reactions
          .filter((r) => r.reaction_type === type)
          .slice(0, 8)
          .map((r) => r.user_name)
          .join(", ");
        return (
          <button
            key={type}
            onClick={() => { if (!currentUser) return base44.auth.redirectToLogin(); toggle.mutate(type); }}
            disabled={toggle.isPending}
            title={names || `Be the first to ${label.toLowerCase()}`}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-medium transition-all disabled:opacity-50 ${
              active ? activeClass : "border-black/10 text-black/50 hover:bg-black/5"
            }`}
          >
            <Icon className={`w-4 h-4 ${active ? "fill-current" : ""}`} />
            {count > 0 && <span>{count}</span>}
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}
      {totalCount > 0 && (
        <span className="text-xs text-black/30 ml-1">{totalCount} {totalCount === 1 ? "reaction" : "reactions"}</span>
      )}
    </div>
  );
}