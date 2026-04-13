import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Trophy, CheckCircle, Vote, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import NominationSocialShare from "@/components/awards/NominationSocialShare";

export default function AwardVote() {
  const [user, setUser] = useState(null);
  const [memberProfile, setMemberProfile] = useState(null);
  const [myVotes, setMyVotes] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const { data: programs = [] } = useQuery({
    queryKey: ["voting-open-programs"],
    queryFn: () => base44.entities.AwardProgram.filter({ status: "voting_open" }, "-year,-month"),
  });

  const activeProgram = programs[0];

  useEffect(() => {
    base44.auth.me().then(async (u) => {
      setUser(u);
      const profiles = await base44.entities.MemberProfile.filter({ user_email: u.email });
      setMemberProfile(profiles[0] || null);
    }).catch(() => base44.auth.redirectToLogin(window.location.href));
  }, []);

  useEffect(() => {
    if (user && activeProgram) {
      base44.entities.AwardVote.filter({ voter_email: user.email, program_id: activeProgram.id }).then(votes => {
        const voteMap = {};
        votes.forEach(v => { voteMap[v.category_id] = v.nomination_id; });
        setMyVotes(voteMap);
      });
    }
  }, [user, activeProgram]);

  const isPaidMember = memberProfile?.membership_plan === "individual_monthly" || memberProfile?.membership_plan === "individual_annual";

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
    const existingVotes = await base44.entities.AwardVote.filter({ program_id: activeProgram.id, voter_email: user.email });
    await Promise.all(existingVotes.map(v => base44.entities.AwardVote.delete(v.id)));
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
      <div className="min-h-screen bg-black flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-[#BFFA30] flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-black" />
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#BFFA30] mb-3">Community Voice</p>
          <h2 className="text-3xl font-black uppercase text-white mb-3">Votes Cast!</h2>
          <p className="text-white/50 text-sm">Thank you for participating. Winners will be announced at the end of the voting period.</p>
        </div>
      </div>
    );
  }

  if (programs.length === 0) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <Vote className="w-14 h-14 mx-auto mb-4 text-white/20" />
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/30 mb-3">Powerful IDEA Awards</p>
          <h2 className="text-3xl font-black uppercase text-white mb-3">No Active Vote</h2>
          <p className="text-white/40 text-sm">Voting isn't open right now. Check back when the next cycle begins.</p>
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
  const progress = totalVotable > 0 ? Math.round((votesCast / totalVotable) * 100) : 0;

  return (
    <div className="min-h-screen bg-black text-white" style={{ fontFamily: "'Poppins', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Condensed:wght@400;700&display=swap');`}</style>

      {/* Header */}
      <div className="relative border-b border-white/10">
        <div className="absolute left-0 top-0 bottom-0 w-2 bg-[#F720BB]" />
        <div className="max-w-2xl mx-auto px-6 sm:px-10 py-16">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#F720BB] mb-3" style={{ fontFamily: "'IBM Plex Sans Condensed', sans-serif" }}>
            Community Vote
          </p>
          <h1 className="text-4xl font-black uppercase text-white mb-1">{activeProgram.title}</h1>
          <p className="text-white/40 text-sm mb-4">Vote for one nominee per category. You can change your votes before submitting.</p>
          {/* Progress */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-1 bg-white/10">
              <div className="h-full bg-[#F720BB] transition-all" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-xs font-black text-white/40 shrink-0">{votesCast}/{totalVotable} categories</p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 sm:px-10 py-12">
        {memberProfile && !isPaidMember && (
          <div className="border border-white/20 p-6 mb-8 flex items-start gap-4 relative">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#F720BB]" />
            <Lock className="w-5 h-5 shrink-0 mt-0.5 text-[#F720BB]" />
            <div>
              <p className="font-black text-sm uppercase tracking-wide mb-1 text-[#F720BB]">Paid Membership Required</p>
              <p className="text-white/40 text-sm leading-relaxed mb-4">
                Voting for community members and organizations is a benefit of paid GAIN Power membership.
              </p>
              <Link to="/MembershipManagement">
                <Button className="bg-[#BFFA30] text-black hover:bg-[#BFFA30]/90 rounded-none px-6 text-xs font-black uppercase tracking-wider">
                  Upgrade Membership →
                </Button>
              </Link>
            </div>
          </div>
        )}

        {isPaidMember && (
          <div className="inline-flex items-center gap-2 border border-[#BFFA30]/40 text-[#BFFA30] text-xs font-black px-4 py-2 mb-8 uppercase tracking-wider">
            ✓ Paid member — voting unlocked
          </div>
        )}

        {isPaidMember && (
          <>
            <div className="space-y-10">
              {categories.map(cat => {
                const noms = nominationsByCategory[cat.id] || [];
                if (noms.length === 0) return null;
                return (
                  <div key={cat.id}>
                    <h3 className="text-sm font-black uppercase tracking-widest mb-4 pb-3 border-b-2 border-[#BFFA30] text-[#BFFA30]"
                      style={{ fontFamily: "'IBM Plex Sans Condensed', sans-serif" }}>
                      {cat.name}
                    </h3>
                    {cat.description && <p className="text-xs text-white/30 mb-4">{cat.description}</p>}
                    <div className="space-y-2">
                      {noms.map(nom => {
                        const isSelected = myVotes[cat.id] === nom.id;
                        return (
                          <div key={nom.id}
                            className={`w-full text-left p-4 border-2 transition-all relative cursor-pointer ${isSelected ? "border-[#BFFA30] bg-[#BFFA30]/10" : "border-white/10 hover:border-white/30"}`}
                            onClick={() => handleVote(cat.id, nom.id)}>
                            {isSelected && <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#BFFA30]" />}
                            <div className="flex items-center justify-between gap-3">
                              <div className={isSelected ? "pl-3" : ""}>
                                <p className="font-black text-sm uppercase text-white">{nom.nominee_name}</p>
                                {nom.nominee_org && <p className={`text-[10px] mt-0.5 ${isSelected ? "text-[#BFFA30]/70" : "text-white/40"}`}>{nom.nominee_org}</p>}
                                <p className={`text-xs mt-2 leading-relaxed ${isSelected ? "text-white/70" : "text-white/40"}`}>{nom.statement}</p>
                                <div className="mt-2 text-white">
                                  <NominationSocialShare nomination={nom} program={activeProgram} />
                                </div>
                              </div>
                              <div className={`w-5 h-5 border-2 shrink-0 flex items-center justify-center ${isSelected ? "border-[#BFFA30] bg-[#BFFA30]" : "border-white/20"}`}>
                                {isSelected && <div className="w-2 h-2 bg-black" />}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {votesCast > 0 && (
              <div className="mt-12 pt-6 border-t border-white/10">
                <Button onClick={handleSubmit} disabled={submitting}
                  className="w-full bg-[#BFFA30] text-black hover:bg-[#BFFA30]/90 rounded-none py-4 text-xs font-black uppercase tracking-wider disabled:opacity-50">
                  {submitting ? "Submitting..." : `Submit ${votesCast} Vote${votesCast !== 1 ? "s" : ""} →`}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}