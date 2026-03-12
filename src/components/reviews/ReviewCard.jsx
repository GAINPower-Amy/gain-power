import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star, ThumbsUp, CheckCircle2, Reply, Calendar, Briefcase } from "lucide-react";
import { toast } from "sonner";

export default function ReviewCard({ review, canRespond = false }) {
  const queryClient = useQueryClient();
  const [showResponse, setShowResponse] = useState(false);
  const [responseText, setResponseText] = useState("");

  const markHelpful = useMutation({
    mutationFn: () =>
      base44.entities.Review.update(review.id, {
        helpful_count: (review.helpful_count || 0) + 1,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      toast.success("Thanks for your feedback!");
    },
  });

  const submitResponse = useMutation({
    mutationFn: () =>
      base44.entities.Review.update(review.id, {
        response_text: responseText,
        response_date: new Date().toISOString(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      setShowResponse(false);
      setResponseText("");
      toast.success("Response posted!");
    },
  });

  return (
    <Card>
      <CardContent className="pt-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= review.rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
              </div>
              {review.is_verified && (
                <Badge className="bg-green-100 text-green-700 text-xs gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Verified Project
                </Badge>
              )}
            </div>
            {review.title && (
              <h4 className="font-semibold text-base">{review.title}</h4>
            )}
          </div>
        </div>

        {/* Reviewer Info */}
        <div className="flex items-center gap-2 text-sm text-black/60 mb-3">
          <span className="font-medium">{review.reviewer_name}</span>
          {review.reviewer_org && (
            <>
              <span>•</span>
              <span>{review.reviewer_org}</span>
            </>
          )}
          <span>•</span>
          <span>{new Date(review.created_date).toLocaleDateString()}</span>
        </div>

        {/* Project Details */}
        {(review.project_type || review.project_date) && (
          <div className="flex flex-wrap gap-3 text-xs text-black/60 mb-3">
            {review.project_type && (
              <div className="flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" />
                {review.project_type}
              </div>
            )}
            {review.project_date && (
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {review.project_date}
              </div>
            )}
          </div>
        )}

        {/* Review Text */}
        {review.review_text && (
          <p className="text-black/70 leading-relaxed mb-4 whitespace-pre-wrap">
            {review.review_text}
          </p>
        )}

        {/* Organization Response */}
        {review.response_text && (
          <div className="bg-slate-50 rounded-lg p-4 mt-4 border-l-4 border-[#12ccf7]">
            <div className="flex items-center gap-2 text-sm font-semibold mb-2">
              <Reply className="w-4 h-4" />
              Response from organization
            </div>
            <p className="text-sm text-black/70 leading-relaxed">
              {review.response_text}
            </p>
            {review.response_date && (
              <p className="text-xs text-black/40 mt-2">
                {new Date(review.response_date).toLocaleDateString()}
              </p>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3 mt-4 pt-4 border-t border-black/5">
          <button
            onClick={() => markHelpful.mutate()}
            disabled={markHelpful.isPending}
            className="flex items-center gap-1.5 text-sm text-black/60 hover:text-black transition-colors"
          >
            <ThumbsUp className="w-4 h-4" />
            Helpful {review.helpful_count > 0 && `(${review.helpful_count})`}
          </button>

          {canRespond && !review.response_text && (
            <button
              onClick={() => setShowResponse(!showResponse)}
              className="flex items-center gap-1.5 text-sm text-[#144fd9] hover:underline"
            >
              <Reply className="w-4 h-4" />
              Respond
            </button>
          )}
        </div>

        {/* Response Form */}
        {showResponse && (
          <div className="mt-4 space-y-3">
            <Textarea
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
              placeholder="Write your response..."
              rows={3}
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => submitResponse.mutate()}
                disabled={!responseText.trim() || submitResponse.isPending}
              >
                Post Response
              </Button>
              <Button size="sm" variant="outline" onClick={() => setShowResponse(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}