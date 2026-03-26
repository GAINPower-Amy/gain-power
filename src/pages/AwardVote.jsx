import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Trophy, CheckCircle, Vote } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AwardVote() {
  const [user, setUser] = useState(null);
  const [myVotes, setMyVotes] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    base44.auth.me().then(async (u) => {
      setUser(u);
      const votes = await base44.entities.AwardVote.filter({ voter_email: u.email });
      const voteMap = {};
      votes.forEach(v => { voteMap[v.category_id] = v.nomination_id; });
      setMyVotes(voteMap);
    }).catch(() => base44.auth.redirectToLogin(window.location.href));
  }, []);

  const { data: programs = [] } = useQuery({
    queryKey: ["voting-open-programs"],
    queryFn: () => base44.entities.AwardProgram.filter({ status: "voting_open" }, "-year,-month"),
  });

  const activeProgram = programs[0];

  const { data: categories = [] } = useQuery({
    queryKey: ["vote-categories", activeProgram?.id],
    queryFn: () => base44.entities.AwardCategory.filter({ program_id: activeProgram.id }, "display_order"),
    enabled: !!activeProgram,
  });

  const { data: nominations = [] } = useQuery({
    queryKey: ["approved-nominations", activeProgram?.id],
    queryFn: () => base44.entities.AwardNomination.filter({ program_id: activeProgram.id, status: "approved" }),
    enabled: !!activeProgram,
  });

  const handleVote = (categoryId, nominationId) => {
    setMyVotes(v => ({ ...v, [categoryId]: nominationId }));
  };

  const handleSubmit = async () => {
    if (!user || !activeProgram) return;
    setSubmitting(true);
    // Delete existing votes for this program by this user
    const existingVotes = await base44.entities.AwardVote.filter({ program_id: activeProgram.id, voter_email: user.email });
    await Promise.all(existingVotes.map(v => base44.entities.AwardVote.delete(v.id)));
    // Create new votes
    await Promise.all(
      Object.entries(myVotes).map(([categoryId, nominationId]) =>
        base44.entities.AwardVote.create({
          program_id: activeProgram.id,
          category_id: categoryId,
          nomination_id: nominationId,
          voter_email: user.email,
        })
      )
    );
    setSubmitted(true);
    setSubmitting(false);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-black uppercase mb-2">Votes Cast!</h2>
          <p className="text-black/50 text-sm">Thank you for participating. Winners will be announced at the end of the voting period.</p>
        </div>
      </div>
    );
  }

  if (programs.length === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <Vote className="w-14 h-14 mx-auto mb-4 text-black/20" />
          <h2 className="text-2xl font-black uppercase mb-2">No Active Vote</h2>
          <p className="text-black/50 text-sm">Voting isn't open right now. Check back when the next cycle begins.</p>
        </div>
      </div>
    );
  }

  const nominationsByCategory = categories.reduce((acc, cat) => {
    acc[cat.id] = nominations.filter(n => n.category_id === cat.id);
    return acc;
  }, {});

  const totalVotable = categories.filter(c => (nominationsByCategory[c.id] || []).length > 0).length;
  const votesCast = Object.keys(myVotes).length;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16">
        <div className="inline-flex items-center gap-2 bg-black/5 text-black text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-6">
          <Vote className="w-3 h-3" /> Community Vote
        </div>
        <h1 className="text-4xl font-black uppercase mb-1">{activeProgram.title}</h1>
        <p className="text-black/50 text-sm mb-2">Vote for one nominee per category. You can change your votes before submitting.</p>
        <p className="text-xs font-bold text-black/30 mb-10">{votesCast} of {totalVotable} categories voted</p>

        <div className="space-y-10">
          {categories.map(cat => {
            const noms = nominationsByCategory[cat.id] || [];
            if (noms.length === 0) return null;
            return (
              <div key={cat.id}>
                <h3 className="text-sm font-black uppercase tracking-wider mb-4 pb-2 border-b-2 border-black">{cat.name}</h3>
                {cat.description && <p className="text-xs text-black/40 mb-3">{cat.description}</p>}
                <div className="space-y-2">
                  {noms.map(nom => (
                    <button type="button" key={nom.id}
                      onClick={() => handleVote(cat.id, nom.id)}
                      className={`w-full text-left p-4 border-2 rounded-xl transition-all ${myVotes[cat.id] === nom.id ? "border-black bg-black text-white" : "border-black/10 hover:border-black/30"}`}>
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-bold text-sm">{nom.nominee_name}</p>
                          {nom.nominee_org && <p className={`text-[10px] mt-0.5 ${myVotes[cat.id] === nom.id ? "text-white/60" : "text-black/40"}`}>{nom.nominee_org}</p>}
                          <p className={`text-xs mt-1.5 leading-relaxed ${myVotes[cat.id] === nom.id ? "text-white/70" : "text-black/50"}`}>{nom.statement}</p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center ${myVotes[cat.id] === nom.id ? "border-white bg-white" : "border-black/20"}`}>
                          {myVotes[cat.id] === nom.id && <div className="w-2.5 h-2.5 rounded-full bg-black" />}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {votesCast > 0 && (
          <div className="mt-10 pt-6 border-t border-black/10">
            <Button onClick={handleSubmit} disabled={submitting}
              className="w-full bg-black text-white rounded-full py-3 text-xs font-bold uppercase tracking-wider hover:bg-black/80 disabled:opacity-50">
              {submitting ? "Submitting..." : `Submit ${votesCast} Vote${votesCast !== 1 ? "s" : ""}`}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}