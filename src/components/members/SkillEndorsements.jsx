import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { ThumbsUp, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";

export default function SkillEndorsements({ profile, currentUser, currentUserProfile, isOwnProfile }) {
  const queryClient = useQueryClient();
  const [expandedSkill, setExpandedSkill] = useState(null);
  const [noteInputs, setNoteInputs] = useState({});

  const { data: endorsements = [] } = useQuery({
    queryKey: ["skill-endorsements", profile.user_email],
    queryFn: () => base44.entities.SkillEndorsement.filter({ endorsed_user_email: profile.user_email }),
    enabled: !!profile.user_email,
  });

  const endorseMutation = useMutation({
    mutationFn: ({ skill, note }) =>
      base44.entities.SkillEndorsement.create({
        endorsed_user_email: profile.user_email,
        endorser_email: currentUser.email,
        endorser_name: currentUserProfile?.full_name || currentUser.full_name,
        endorser_headshot: currentUserProfile?.headshot || null,
        skill,
        note: note || "",
      }),
    onMutate: async ({ skill, note }) => {
      await queryClient.cancelQueries({ queryKey: ["skill-endorsements", profile.user_email] });
      const previous = queryClient.getQueryData(["skill-endorsements", profile.user_email]);
      // Optimistic: highlight the button right away, then confirm or roll back.
      queryClient.setQueryData(["skill-endorsements", profile.user_email], (old = []) => [
        ...old,
        {
          id: `temp-${skill}`,
          skill,
          note: note || "",
          endorsed_user_email: profile.user_email,
          endorser_email: currentUser?.email,
          endorser_name: currentUserProfile?.full_name || currentUser?.full_name,
          endorser_headshot: currentUserProfile?.headshot || null,
        },
      ]);
      return { previous };
    },
    onError: (err, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(["skill-endorsements", profile.user_email], context.previous);
      toast.error(err?.message ? `Couldn't save your endorsement: ${err.message}` : "Couldn't save your endorsement — please try again.");
    },
    onSuccess: (created, { skill }) => {
      queryClient.setQueryData(["skill-endorsements", profile.user_email], (old = []) =>
        old.map((e) => (e.id === `temp-${skill}` ? { ...e, id: created?.id || e.id } : e))
      );
      queryClient.invalidateQueries({ queryKey: ["skill-endorsements", profile.user_email] });
      toast.success(`Thanks! You endorsed ${skill}.`);
    },
  });

  const unendorseMutation = useMutation({
    mutationFn: (id) => base44.entities.SkillEndorsement.delete(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["skill-endorsements", profile.user_email] });
      const previous = queryClient.getQueryData(["skill-endorsements", profile.user_email]);
      queryClient.setQueryData(["skill-endorsements", profile.user_email], (old = []) => old.filter((e) => e.id !== id));
      return { previous };
    },
    onError: (_err, _id, context) => {
      if (context?.previous) queryClient.setQueryData(["skill-endorsements", profile.user_email], context.previous);
      toast.error("Couldn't remove your endorsement — please try again.");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["skill-endorsements", profile.user_email] });
    },
  });

  const pendingSkill = endorseMutation.isPending ? endorseMutation.variables?.skill : null;
  const removingId = unendorseMutation.isPending ? unendorseMutation.variables : null;

  const getSkillEndorsements = (skill) => endorsements.filter((e) => e.skill === skill);
  const myEndorsement = (skill) => endorsements.find((e) => e.skill === skill && e.endorser_email === currentUser?.email);

  const handleEndorse = (skill) => {
    if (!currentUser) return base44.auth.redirectToLogin();
    const existing = myEndorsement(skill);
    if (existing) {
      unendorseMutation.mutate(existing.id);
    } else {
      endorseMutation.mutate({ skill, note: noteInputs[skill] || "" });
      setNoteInputs((prev) => ({ ...prev, [skill]: "" }));
      setExpandedSkill(null);
    }
  };

  if (!profile.skills?.length) return null;

  return (
    <div>
      <h2 className="text-sm font-semibold text-black/40 uppercase tracking-wider mb-3">Skills & Endorsements</h2>
      <div className="space-y-2">
        {profile.skills.map((skill) => {
          const skillEndorsements = getSkillEndorsements(skill);
          const my = myEndorsement(skill);
          const endorsed = !!my;
          const isExpanded = expandedSkill === skill;
          const isSaving = pendingSkill === skill;
          const isRemoving = !!my && removingId === my.id;

          return (
            <div key={skill} className="border border-black/8 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 bg-white">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium">{skill}</span>
                  {skillEndorsements.length > 0 && (
                    <div className="flex items-center gap-1">
                      <div className="flex -space-x-1.5">
                        {skillEndorsements.slice(0, 4).map((e, i) => (
                          <div key={i} title={e.endorser_name} className="w-5 h-5 rounded-full border border-white bg-black/10 overflow-hidden shrink-0">
                            {e.endorser_headshot
                              ? <img src={e.endorser_headshot} className="w-full h-full object-cover" />
                              : <span className="text-[8px] font-bold text-black/30 flex items-center justify-center h-full">{e.endorser_name?.[0]}</span>}
                          </div>
                        ))}
                      </div>
                      <button
                        onClick={() => setExpandedSkill(isExpanded ? null : skill)}
                        className="text-xs text-black/40 hover:text-black transition-colors flex items-center gap-0.5"
                      >
                        {skillEndorsements.length}
                        {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>
                    </div>
                  )}
                </div>

                {!isOwnProfile && currentUser && (
                  <button
                    onClick={() => endorsed ? handleEndorse(skill) : setExpandedSkill(isExpanded ? null : skill)}
                    disabled={isSaving || isRemoving}
                    className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full transition-all font-medium disabled:opacity-60 ${
                      endorsed
                        ? "bg-[#144fd9]/10 text-[#144fd9] hover:bg-[#144fd9]/20"
                        : "bg-black/5 text-black/50 hover:bg-black/10 hover:text-black"
                    }`}
                  >
                    <ThumbsUp className={`w-3 h-3 ${endorsed ? "fill-[#144fd9]" : ""}`} />
                    {isSaving ? "Endorsing…" : endorsed ? "Endorsed" : "Endorse"}
                  </button>
                )}
              </div>

              {/* Expanded: endorser list or endorse form */}
              {isExpanded && (
                <div className="border-t border-black/5 bg-black/[0.02] px-4 py-3 space-y-3">
                  {skillEndorsements.length > 0 && (
                    <div className="space-y-2">
                      {skillEndorsements.map((e) => (
                        <div key={e.id} className="flex items-start gap-2">
                          <div className="w-6 h-6 rounded-full bg-black/10 overflow-hidden shrink-0 mt-0.5">
                            {e.endorser_headshot
                              ? <img src={e.endorser_headshot} className="w-full h-full object-cover" />
                              : <span className="text-[9px] font-bold text-black/30 flex items-center justify-center h-full">{e.endorser_name?.[0]}</span>}
                          </div>
                          <div>
                            <span className="text-xs font-semibold">{e.endorser_name}</span>
                            {e.note && <p className="text-xs text-black/50 mt-0.5">"{e.note}"</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {!isOwnProfile && !endorsed && currentUser && (
                    <div className="space-y-2">
                      <Textarea
                        placeholder="Add a short note (optional)..."
                        rows={2}
                        value={noteInputs[skill] || ""}
                        onChange={(e) => setNoteInputs((prev) => ({ ...prev, [skill]: e.target.value }))}
                        className="text-xs resize-none"
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => handleEndorse(skill)} disabled={isSaving} className="text-xs bg-black text-white rounded-full h-7">
                          <ThumbsUp className="w-3 h-3 mr-1" /> Endorse {skill}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setExpandedSkill(null)} className="text-xs rounded-full h-7">
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}