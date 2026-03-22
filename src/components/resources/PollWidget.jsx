import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BarChart2, CheckCircle2, Lock } from "lucide-react";

export default function PollWidget({ contentType, contentId }) {
  const [userEmail, setUserEmail] = useState(null);
  const [selected, setSelected] = useState([]);
  const qc = useQueryClient();

  useEffect(() => {
    base44.auth.me().then((me) => { if (me) setUserEmail(me.email); }).catch(() => {});
  }, []);

  const { data: polls = [] } = useQuery({
    queryKey: ["polls", contentType, contentId],
    queryFn: () => base44.entities.Poll.filter({ content_type: contentType, content_id: contentId, status: "active" }),
    enabled: !!contentId,
  });

  const poll = polls[0];

  const { data: myVotes = [] } = useQuery({
    queryKey: ["poll-my-vote", poll?.id, userEmail],
    queryFn: () => base44.entities.PollVote.filter({ poll_id: poll.id, voter_email: userEmail }),
    enabled: !!poll && !!userEmail,
  });

  const { data: allVotes = [] } = useQuery({
    queryKey: ["poll-votes", poll?.id],
    queryFn: () => base44.entities.PollVote.filter({ poll_id: poll.id }),
    enabled: !!poll,
  });

  const hasVoted = myVotes.length > 0;

  const { mutate: submitVote, isPending } = useMutation({
    mutationFn: async () => {
      await base44.entities.PollVote.create({
        poll_id: poll.id,
        voter_email: userEmail,
        selected_options: selected,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["poll-my-vote", poll.id, userEmail] });
      qc.invalidateQueries({ queryKey: ["poll-votes", poll.id] });
    },
  });

  if (!poll) return null;

  // tally votes
  const tally = {};
  (poll.options || []).forEach((o) => { tally[o] = 0; });
  allVotes.forEach((v) => {
    (v.selected_options || []).forEach((o) => { tally[o] = (tally[o] || 0) + 1; });
  });
  const totalVoters = allVotes.length;
  const mySelection = myVotes[0]?.selected_options || [];

  const toggleOption = (opt) => {
    if (poll.allow_multiple) {
      setSelected((prev) => prev.includes(opt) ? prev.filter((x) => x !== opt) : [...prev, opt]);
    } else {
      setSelected([opt]);
    }
  };

  return (
    <div className="mt-3 border border-[#12ccf7]/20 bg-[#12ccf7]/5 rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2.5">
        <BarChart2 className="w-3.5 h-3.5 text-[#0a8fb0]" />
        <p className="text-[10px] font-black uppercase tracking-widest text-[#0a8fb0]">Community Poll</p>
        {poll.status === "closed" && <Lock className="w-3 h-3 text-black/30 ml-auto" />}
      </div>
      <p className="text-sm font-semibold text-black mb-3 leading-snug">{poll.question}</p>

      {(hasVoted || poll.status === "closed") ? (
        // Results view
        <div className="space-y-2">
          {(poll.options || []).map((opt) => {
            const count = tally[opt] || 0;
            const pct = totalVoters > 0 ? Math.round((count / totalVoters) * 100) : 0;
            const isMine = mySelection.includes(opt);
            return (
              <div key={opt}>
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs font-medium ${isMine ? "text-[#0a8fb0]" : "text-black/60"}`}>
                    {isMine && <CheckCircle2 className="w-3 h-3 inline mr-1 mb-0.5" />}{opt}
                  </span>
                  <span className="text-[10px] text-black/40">{pct}% ({count})</span>
                </div>
                <div className="h-1.5 bg-black/5 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: isMine ? "#12ccf7" : "#000", opacity: isMine ? 1 : 0.15 }} />
                </div>
              </div>
            );
          })}
          <p className="text-[10px] text-black/30 mt-2">{totalVoters} response{totalVoters !== 1 ? "s" : ""}</p>
        </div>
      ) : (
        // Voting view
        <div className="space-y-2">
          {(poll.options || []).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => toggleOption(opt)}
              className={`w-full text-left text-xs px-3 py-2 rounded-lg border transition-all font-medium ${
                selected.includes(opt) ? "border-[#12ccf7] bg-[#12ccf7]/10 text-black" : "border-black/10 bg-white text-black/60 hover:border-black/20"
              }`}
            >
              {opt}
            </button>
          ))}
          {!userEmail ? (
            <p className="text-[10px] text-black/30 mt-1">Sign in to vote</p>
          ) : (
            <button
              disabled={selected.length === 0 || isPending}
              onClick={() => submitVote()}
              className="mt-1 w-full bg-black text-white text-[10px] font-bold uppercase tracking-wider py-2 rounded-lg disabled:opacity-30 hover:bg-black/80 transition-colors"
            >
              {isPending ? "Submitting…" : "Submit Vote"}
            </button>
          )}
          {poll.allow_multiple && <p className="text-[10px] text-black/30">Select all that apply</p>}
        </div>
      )}
    </div>
  );
}