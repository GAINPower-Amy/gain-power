import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star } from "lucide-react";
import { toast } from "sonner";

export default function ReviewForm({ orgId, onSuccess }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [formData, setFormData] = useState({
    title: "",
    review_text: "",
    reviewer_org: "",
    project_type: "",
    project_date: "",
  });

  useEffect(() => {
    base44.auth.me().then((me) => {
      setUser(me);
    });
  }, []);

  const submitReview = useMutation({
    mutationFn: async () => {
      if (!rating) {
        throw new Error("Please select a rating");
      }
      if (!formData.review_text) {
        throw new Error("Please write a review");
      }

      await base44.entities.Review.create({
        org_id: orgId,
        reviewer_email: user.email,
        reviewer_name: user.full_name,
        reviewer_org: formData.reviewer_org,
        rating,
        title: formData.title,
        review_text: formData.review_text,
        project_type: formData.project_type,
        project_date: formData.project_date,
        status: "pending",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      toast.success("Review submitted! It will be visible after approval.");
      setRating(0);
      setFormData({
        title: "",
        review_text: "",
        reviewer_org: "",
        project_type: "",
        project_date: "",
      });
      if (onSuccess) onSuccess();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Write a Review</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Star Rating */}
        <div>
          <Label className="mb-2 block">Your Rating *</Label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
                className="transition-transform hover:scale-110"
              >
                <Star
                  className={`w-8 h-8 ${
                    star <= (hoverRating || rating)
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-300"
                  }`}
                />
              </button>
            ))}
          </div>
          {rating > 0 && (
            <p className="text-sm text-black/60 mt-1">
              {rating === 5 && "Excellent!"}
              {rating === 4 && "Very Good"}
              {rating === 3 && "Good"}
              {rating === 2 && "Fair"}
              {rating === 1 && "Poor"}
            </p>
          )}
        </div>

        {/* Review Title */}
        <div>
          <Label>Review Title</Label>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g., Outstanding digital strategy work"
          />
        </div>

        {/* Review Text */}
        <div>
          <Label>Your Review *</Label>
          <Textarea
            value={formData.review_text}
            onChange={(e) => setFormData({ ...formData, review_text: e.target.value })}
            placeholder="Share your experience working with this vendor..."
            rows={5}
          />
        </div>

        {/* Project Details */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label>Your Organization/Campaign</Label>
            <Input
              value={formData.reviewer_org}
              onChange={(e) => setFormData({ ...formData, reviewer_org: e.target.value })}
              placeholder="e.g., Smith for Senate"
            />
          </div>
          <div>
            <Label>Project Type</Label>
            <Input
              value={formData.project_type}
              onChange={(e) => setFormData({ ...formData, project_type: e.target.value })}
              placeholder="e.g., Digital Ads Campaign"
            />
          </div>
        </div>

        <div>
          <Label>Project Completion Date</Label>
          <Input
            value={formData.project_date}
            onChange={(e) => setFormData({ ...formData, project_date: e.target.value })}
            placeholder="e.g., November 2025"
          />
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-900 leading-relaxed">
            Your review will be reviewed by our team before being published. Verified projects may receive a special badge.
          </p>
        </div>

        <Button
          onClick={() => submitReview.mutate()}
          disabled={submitReview.isPending}
          className="w-full bg-black text-white hover:bg-black/80"
        >
          Submit Review
        </Button>
      </CardContent>
    </Card>
  );
}