import React from "react";
import { Award, CheckCircle2, Eye, Lock, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function MyScoreCard({ rfp, proposal }) {
  const isShared = rfp?.rubric_visibility === "public";
  const hasScore = Number(proposal?.score_count) > 0 && proposal?.score_percentage != null;

  if (!hasScore) {
    return (
      <p className="text-xs text-black/50 flex items-center gap-1.5 mt-4">
        {isShared ? <Eye className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
        {isShared
          ? "Your score will appear here once the organization has reviewed your proposal."
          : "This organization keeps its scoring internal."}
      </p>
    );
  }

  return (
    <div className="mt-4 border-t pt-4">
      <div className="flex items-center gap-3">
        <TrendingUp className="w-5 h-5 text-black/70" />
        <div>
          <p className="font-semibold">Your score: {proposal.score_percentage}%</p>
          <p className="text-sm text-black/60">
            {proposal.score_total} of {proposal.score_max} points
            {Number(proposal.score_count) > 1 && ` · averaged across ${proposal.score_count} reviewers`}
          </p>
        </div>
      </div>

      {proposal.status === "awarded" && (
        <p className="text-sm font-semibold text-green-700 mt-3 flex items-center gap-1.5 flex-wrap">
          <Award className="w-4 h-4" />
          Your proposal was awarded this project.
          {proposal.award_tier && (
            <Badge className="bg-[#bffa30] text-black border-transparent ml-1">{proposal.award_tier}</Badge>
          )}
        </p>
      )}
      {proposal.status === "shortlisted" && (
        <p className="text-sm font-semibold text-blue-700 mt-3 flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4" />
          You've been shortlisted.
        </p>
      )}

      {proposal.score_feedback && (
        <div className="mt-3 bg-black/[0.03] rounded-lg p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-black/40 mb-1">Feedback</p>
          <p className="text-sm text-black/70 whitespace-pre-wrap">{proposal.score_feedback}</p>
        </div>
      )}

      <Badge variant="outline" className="mt-3">Scored against the published rubric</Badge>
    </div>
  );
}