import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import TextWithMentions from "../shared/TextWithMentions";

export default function CommentsThread({ postId, postType, currentUser, currentUserProfile }) {
  const [body, setBody] = useState("");
  const queryClient = useQueryClient();
  const qk = ["post-comments", postId];

  const { data: comments = [] } = useQuery({
    queryKey: qk,
    queryFn: () => base44.entities.PostComment.filter({ post_id: postId }, "created_date", 100),
    enabled: !!postId,
  });

  const addComment = useMutation({
    mutationFn: () => base44.entities.PostComment.create({
      post_id: postId,
      post_type: postType,
      author_email: currentUser.email,
      author_name: currentUserProfile?.full_name || currentUser.full_name,
      author_headshot: currentUserProfile?.headshot || null,
      body: body.trim(),
    }),
    onSuccess: () => { setBody(""); queryClient.invalidateQueries(qk); },
  });

  const deleteComment = useMutation({
    mutationFn: (id) => base44.entities.PostComment.delete(id),
    onSuccess: () => queryClient.invalidateQueries(qk),
  });

  const canComment = !!currentUser && currentUserProfile?.status === "approved";

  return (
    <div className="mt-4 border-t border-black/5 pt-4 space-y-3">
      {/* Existing comments */}
      {comments.map((c) => (
        <div key={c.id} className="flex gap-2.5 group">
          <div className="w-7 h-7 rounded-full bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
            {c.author_headshot
              ? <img src={c.author_headshot} alt={c.author_name} className="w-full h-full object-cover" />
              : <span className="text-xs font-bold text-black/20">{c.author_name?.[0]}</span>}
          </div>
          <div className="flex-1 min-w-0">
            <div className="bg-black/[0.03] rounded-xl px-3 py-2">
              <span className="text-xs font-semibold mr-1.5">{c.author_name}</span>
              <span className="text-xs text-black/70 leading-relaxed whitespace-pre-wrap"><TextWithMentions text={c.body} /></span>
            </div>
            <div className="flex items-center gap-2 mt-0.5 px-1">
              <span className="text-[10px] text-black/30">
                {c.created_date ? formatDistanceToNow(new Date(c.created_date), { addSuffix: true }) : ""}
              </span>
              {(currentUser?.email === c.author_email || currentUser?.role === "admin") && (
                <button
                  onClick={() => deleteComment.mutate(c.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] text-red-400 hover:text-red-600 flex items-center gap-0.5"
                >
                  <Trash2 className="w-3 h-3" /> Delete
                </button>
              )}
            </div>
          </div>
        </div>
      ))}

      {/* Input */}
      {canComment && (
        <div className="flex gap-2.5 items-start">
          <div className="w-7 h-7 rounded-full bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
            {currentUserProfile?.headshot
              ? <img src={currentUserProfile.headshot} className="w-full h-full object-cover" />
              : <span className="text-xs font-bold text-black/20">{currentUser.full_name?.[0]}</span>}
          </div>
          <div className="flex-1 flex gap-2 items-center bg-black/[0.03] rounded-xl px-3 py-2">
            <input
              type="text"
              className="flex-1 text-xs bg-transparent outline-none placeholder:text-black/30"
              placeholder="Write a comment..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && body.trim()) { e.preventDefault(); addComment.mutate(); } }}
            />
            <button
              onClick={() => body.trim() && addComment.mutate()}
              disabled={!body.trim() || addComment.isPending}
              className="text-black/30 hover:text-black disabled:opacity-30 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {!currentUser && (
        <p className="text-xs text-black/30 text-center py-1">Sign in to comment</p>
      )}
    </div>
  );
}