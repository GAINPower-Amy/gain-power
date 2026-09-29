import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { BookmarkPlus, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const CHAR_LIMIT = 500;

const TYPE_LABELS = {
  article: "Article",
  resource: "Resource",
  tool: "Tool",
};

export default function QuickPostComposer({ user, onPostCreated, prefillText }) {
  const [body, setBody] = useState(prefillText || "");
  const [posting, setPosting] = useState(false);
  const [expanded, setExpanded] = useState(!!prefillText);
  const [requestDirectory, setRequestDirectory] = useState(false);
  const [directoryType, setDirectoryType] = useState("article");

  React.useEffect(() => {
    if (prefillText) {
      setBody(prefillText);
      setExpanded(true);
    }
  }, [prefillText]);

  const memberName = user?.full_name || user?.email?.split("@")[0] || "Member";

  const handleSubmit = async () => {
    const trimmed = body.trim();
    if (!trimmed || posting) return;
    setPosting(true);
    try {
      const mine = await base44.functions.invoke('getMyMemberProfile', {});
      const profile = (mine?.data || mine)?.profile || null;
      await base44.entities.MemberPost.create({
        author_email: user.email,
        author_name: profile?.full_name || memberName,
        author_headshot: profile?.headshot || "",
        body: trimmed,
        status: "published",
        published_at: new Date().toISOString(),
        directory_request_type: requestDirectory ? directoryType : "none",
        directory_request_status: requestDirectory ? "requested" : "none",
      });
      setBody("");
      setExpanded(false);
      setRequestDirectory(false);
      setDirectoryType("article");
      if (onPostCreated) onPostCreated();
    } catch (e) {
      // silently fail — the feed subscription will pick up the post
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-black/10 p-5 shadow-sm">
      {!expanded ? (
        <button
          onClick={() => setExpanded(true)}
          className="w-full flex items-center gap-3 text-left text-black/40 hover:text-black/70 transition-colors"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#12ccf7] to-[#eb00b0] flex items-center justify-center text-white font-bold text-sm shrink-0">
            {memberName.charAt(0).toUpperCase()}
          </div>
          <span className="text-sm font-medium">What's happening in the movement, {memberName.split(" ")[0]}?</span>
        </button>
      ) : (
        <div>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#12ccf7] to-[#eb00b0] flex items-center justify-center text-white font-bold text-sm shrink-0">
              {memberName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Share a win, ask a question, post a resource..."
                className="w-full border-0 outline-none resize-none text-sm text-black placeholder:text-black/30 min-h-[80px]"
                autoFocus
                maxLength={CHAR_LIMIT}
              />

              {/* Private directory request toggle */}
              <div className="mt-2">
                {!requestDirectory ? (
                  <button
                    onClick={() => setRequestDirectory(true)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-black/40 hover:text-black/70 transition-colors"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    Request to add to resource directory
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-2 text-[11px] bg-[#12ccf7]/10 border border-[#12ccf7]/30 rounded-full px-3 py-1.5">
                    <BookmarkPlus className="w-3.5 h-3.5 text-[#144fd9]" />
                    <span className="text-black/50">Add as</span>
                    <select
                      value={directoryType}
                      onChange={(e) => setDirectoryType(e.target.value)}
                      className="text-[11px] border-0 bg-transparent font-semibold text-black focus:outline-none"
                    >
                      <option value="article">Article</option>
                      <option value="resource">Resource</option>
                      <option value="tool">Tool</option>
                    </select>
                    <button
                      onClick={() => { setRequestDirectory(false); setDirectoryType("article"); }}
                      className="text-black/40 hover:text-black"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-black/5">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-medium ${body.length > CHAR_LIMIT * 0.8 ? "text-red-500" : "text-black/30"}`}>
                    {body.length}/{CHAR_LIMIT}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { setExpanded(false); setBody(""); setRequestDirectory(false); }}
                    className="text-xs text-black/30 hover:text-black/60 font-medium px-3 py-1.5 rounded-full hover:bg-black/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <Button
                    onClick={handleSubmit}
                    disabled={!body.trim() || posting}
                    size="sm"
                    className="bg-black text-white hover:bg-black/80 rounded-full px-5 h-8 text-xs font-bold"
                  >
                    {posting ? "Posting..." : "Post"}
                    {!posting && <Send className="w-3 h-3 ml-1" />}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}