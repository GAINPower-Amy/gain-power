import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { MessageSquare, Star, Trophy } from "lucide-react";
import { toast } from "sonner";
import RFPMessageThread from "./RFPMessageThread";

const STATUS_STYLES = {
  awarded: "bg-green-100 text-green-700",
  shortlisted: "bg-blue-100 text-blue-700",
  declined: "bg-red-100 text-red-700",
  under_review: "bg-amber-100 text-amber-700",
};

export default function ProposalReviewCard({ rfp, proposal, scores = [], rank, user, rfpRequest }) {
  const queryClient = useQueryClient();
  const criteria = rfp?.rubric_criteria || [];
  const myScore = scores.find((s) => s.evaluator_email === user?.email);

  const [showScoring, setShowScoring] = useState(false);
  const [showThread, setShowThread] = useState(false);
  const [points, setPoints] = useState({});
  const [comments, setComments] = useState({});
  const [feedback, setFeedback] = useState("");
  const [tierDraft, setTierDraft] = useState("");

  useEffect(() => {
    if (!myScore) return;
    const nextPoints = {};
    const nextComments = {};
    (myScore.criterion_scores || []).forEach((entry) => {
      nextPoints[entry.criterion] = String(entry.points ?? "");
      nextComments[entry.criterion] = entry.comment || "";
    });
    setPoints(nextPoints);
    setComments(nextComments);
    setFeedback(myScore.feedback || "");
  }, [myScore?.id]);

  const maxPoints = criteria.reduce((sum, c) => sum + (Number(c.max_points) || 0), 0);
  const liveTotal = criteria.reduce((sum, c) => sum + (Number(points[c.criterion]) || 0), 0);
  const livePercentage = maxPoints > 0 ? Math.round((liveTotal / maxPoints) * 1000) / 10 : 0;
  const average = scores.length
    ? Math.round((scores.reduce((sum, s) => sum + (Number(s.percentage) || 0), 0) / scores.length) * 10) / 10
    : null;

  const review = useMutation({
    mutationFn: async (payload) => {
      const response = await base44.functions.invoke("reviewProposal", {
        proposal_id: proposal.id,
        ...payload,
      });
      if (response?.data?.error) throw new Error(response.data.error);
      return response.data;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      queryClient.invalidateQueries({ queryKey: ["proposal-scores"] });
      if (variables.action === "set_status") {
        const tier = variables.status === "awarded" && variables.award_tier ? ` (${variables.award_tier})` : "";
        toast.success(`Proposal marked ${variables.status.replace("_", " ")}${tier}`);
        return;
      }
      if (data?.auto_applied) {
        toast.success(`Score saved — proposal automatically moved to ${data.status}`);
      } else {
        toast.success(`Score saved: ${data?.score?.percentage}%`);
      }
      setShowScoring(false);
    },
    onError: (error) => toast.error(error.message),
  });

  const handleSaveScore = () => {
    const untouched = criteria.every((c) => points[c.criterion] === undefined || points[c.criterion] === "");
    if (untouched) {
      toast.error("Enter a score for at least one criterion");
      return;
    }
    review.mutate({
      action: "score",
      criterion_scores: criteria.map((c) => ({
        criterion: c.criterion,
        points: Number(points[c.criterion]) || 0,
        comment: comments[c.criterion] || "",
      })),
      feedback,
    });
  };

  const canDecide = ["submitted", "under_review"].includes(proposal.status);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              {rank === 1 && average != null && (
                <Badge className="bg-[#12ccf7] text-black hover:bg-[#12ccf7] gap-1">
                  <Trophy className="w-3 h-3" /> Top ranked
                </Badge>
              )}
              <h4 className="font-semibold">{proposal.vendor_org_name}</h4>
              {average != null && (
                <Badge variant="outline" className="gap-1">
                  <Star className="w-3 h-3" />
                  {average}%{scores.length > 1 && ` · ${scores.length} reviewers`}
                </Badge>
              )}
            </div>
            <p className="text-sm text-black/60">{proposal.vendor_contact_name}</p>
          </div>
          <div className="flex gap-2 items-center shrink-0">
            <Badge className={STATUS_STYLES[proposal.status] || "bg-gray-100 text-gray-700"}>
              {proposal.status.replace("_", " ")}
            </Badge>
            {proposal.status === "awarded" && proposal.award_tier && (
              <Badge className="bg-[#bffa30] text-black border-transparent">{proposal.award_tier}</Badge>
            )}
            <Button size="sm" variant="outline" className="gap-1" onClick={() => setShowThread((prev) => !prev)}>
              <MessageSquare className="w-4 h-4" />
              {showThread ? "Hide Chat" : "Message"}
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-black/70 whitespace-pre-wrap">{proposal.cover_letter}</p>

        {proposal.question_answers?.length > 0 && (
          <div className="border-t pt-4 space-y-3">
            <p className="text-sm font-semibold">
              {rfp?.standard_solicitation_name ? "Standard answers" : "Answers"}
            </p>
            {proposal.question_answers.map((entry, index) => (
              <div key={`${entry.question}-${index}`}>
                <p className="text-sm font-medium">{entry.question}</p>
                <p className="text-sm text-black/70 whitespace-pre-wrap">
                  {entry.answer?.trim() || "— not answered —"}
                </p>
              </div>
            ))}
          </div>
        )}

        {(proposal.proposed_budget || proposal.proposed_timeline) && (
          <div className="flex gap-6 text-sm">
            {proposal.proposed_budget && (
              <div>
                <span className="text-black/60">Budget: </span>
                <span className="font-medium">{proposal.proposed_budget}</span>
              </div>
            )}
            {proposal.proposed_timeline && (
              <div>
                <span className="text-black/60">Timeline: </span>
                <span className="font-medium">{proposal.proposed_timeline}</span>
              </div>
            )}
          </div>
        )}

        {/* Scoring */}
        {criteria.length === 0 ? (
          <p className="text-sm text-black/60 bg-black/[0.03] rounded-lg p-3">
            This RFP has no scoring rubric. Add criteria to the RFP and it will appear here.
          </p>
        ) : (
          <div className="border-t pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm">Scoring rubric</p>
                <p className="text-xs text-black/50">
                  {myScore
                    ? `Your score: ${myScore.percentage}% (${myScore.total_points} of ${myScore.max_points})`
                    : "You haven't scored this proposal yet"}
                </p>
              </div>
              <Button size="sm" variant="outline" onClick={() => setShowScoring((prev) => !prev)}>
                {showScoring ? "Close" : myScore ? "Edit your score" : "Score this proposal"}
              </Button>
            </div>

            {showScoring && (
              <div className="mt-4 space-y-4">
                {criteria.map((criterion) => (
                  <div key={criterion.criterion} className="border border-black/10 rounded-lg p-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium">{criterion.criterion}</p>
                        {criterion.description && (
                          <p className="text-xs text-black/50">{criterion.description}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Input
                          type="number"
                          min="0"
                          max={criterion.max_points}
                          value={points[criterion.criterion] ?? ""}
                          onChange={(e) =>
                            setPoints((prev) => ({ ...prev, [criterion.criterion]: e.target.value }))
                          }
                          className="w-20"
                          aria-label={`Score for ${criterion.criterion}`}
                        />
                        <span className="text-sm text-black/50">/ {criterion.max_points}</span>
                      </div>
                    </div>
                    {criterion.anchors?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 items-baseline">
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-black/40">
                          Anchors
                        </span>
                        {criterion.anchors
                          .slice()
                          .sort((a, b) => (Number(a.points) || 0) - (Number(b.points) || 0))
                          .map((a, i) => (
                            <span key={i} className="text-xs text-black/60">
                              <span className="font-semibold text-black/80">{a.points}</span>
                              {" — "}
                              {a.label}
                            </span>
                          ))}
                      </div>
                    )}
                    <Input
                      value={comments[criterion.criterion] || ""}
                      onChange={(e) =>
                        setComments((prev) => ({ ...prev, [criterion.criterion]: e.target.value }))
                      }
                      placeholder="Private note for your team (not shared with the vendor)"
                      className="mt-2"
                      aria-label={`Note for ${criterion.criterion}`}
                    />
                  </div>
                ))}

                <div className="flex items-center justify-between bg-black/[0.03] rounded-lg p-3">
                  <span className="text-sm font-medium">Running total</span>
                  <span className="font-semibold">
                    {liveTotal} / {maxPoints} &nbsp;·&nbsp; {livePercentage}%
                  </span>
                </div>

                <div>
                  <Label className="mb-1 block">
                    Overall feedback{" "}
                    {rfp?.rubric_visibility === "public" ? "(shared with the vendor)" : "(internal)"}
                  </Label>
                  <Textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Why this score — strengths, gaps, what would make the proposal stronger..."
                    rows={3}
                    aria-label="Overall feedback"
                  />
                </div>

                <Button onClick={handleSaveScore} disabled={review.isPending}>
                  {review.isPending ? "Saving..." : "Save score"}
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Decision */}
        {(canDecide || proposal.status === "shortlisted") && (
          <div className="flex flex-wrap gap-2 pt-2">
            {canDecide && (
              <>
                <Button
                  size="sm"
                  onClick={() => review.mutate({ action: "set_status", status: "shortlisted" })}
                  disabled={review.isPending}
                >
                  Shortlist
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => review.mutate({ action: "set_status", status: "declined" })}
                  disabled={review.isPending}
                >
                  Decline
                </Button>
              </>
            )}
            {proposal.status !== "awarded" &&
              (rfp.award_tiers?.length ? (
                <div className="flex items-center gap-2">
                  <Select value={tierDraft} onValueChange={setTierDraft}>
                    <SelectTrigger className="h-8 w-44">
                      <SelectValue placeholder="Select tier…" />
                    </SelectTrigger>
                    <SelectContent>
                      {rfp.award_tiers.map((t) => (
                        <SelectItem key={t.name} value={t.name}>
                          {t.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    size="sm"
                    className="gap-1"
                    disabled={!tierDraft || review.isPending}
                    onClick={() =>
                      review.mutate({ action: "set_status", status: "awarded", award_tier: tierDraft })
                    }
                  >
                    <Trophy className="w-4 h-4" />
                    Confirm award
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  onClick={() => review.mutate({ action: "set_status", status: "awarded" })}
                  disabled={review.isPending}
                >
                  <Trophy className="w-4 h-4" />
                  Award
                </Button>
              ))}
          </div>
        )}

        {showThread && rfpRequest && user && (
          <RFPMessageThread
            rfpRequest={rfpRequest}
            vendorOrgId={proposal.vendor_org_id}
            vendorOrgName={proposal.vendor_org_name}
            currentUser={user}
            onClose={() => setShowThread(false)}
          />
        )}
      </CardContent>
    </Card>
  );
}