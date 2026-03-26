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
  const [formData, setFormData] = useState({
    title: "",
    endorsement_text: "",
    endorser_org: "",
    project_type: "",
    project_date: "",
    star_rating: 0,
    relationship_type: "",
  });

  useEffect(() => {
    base44.auth.me().then((me) => {
      setUser(me);
    });
  }, []);

  const submitReview = useMutation({
    mutationFn: async () => {
      if (!formData.relationship_type) {
        throw new Error("Please select your relationship to this organization");
      }
      if (!formData.endorsement_text) {
        throw new Error("Please write your endorsement");
      }

      await base44.entities.Endorsement.create({
        org_id: orgId,
        endorser_email: user.email,
        endorser_name: user.full_name,
        endorser_org: formData.endorser_org,
        title: formData.title,
        endorsement_text: formData.endorsement_text,
        star_rating: formData.star_rating || null,
        relationship_type: formData.relationship_type,
        project_type: formData.project_type,
        project_date: formData.project_date,
        status: "pending",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["endorsements"] });
      toast.success("Endorsement submitted! It will be visible after approval.");
      setFormData({
        title: "",
        endorsement_text: "",
        endorser_org: "",
        project_type: "",
        project_date: "",
        star_rating: 0,
        relationship_type: "",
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
        <CardTitle className="flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-400" />
          Write an Endorsement
        </CardTitle>
        <p className="text-sm text-black/60">
          Share your positive experience working with this organization
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Relationship Type */}
        <div>
          <Label>Your relationship to this organization *</Label>
          <div className="flex gap-3 mt-2">
            {[
              { value: "paid_client", label: "Paid Client", desc: "You hired them for a project" },
              { value: "collaborator", label: "Collaborator", desc: "You worked alongside them" },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setFormData({ ...formData, relationship_type: opt.value })}
                className={`flex-1 rounded-xl border-2 px-4 py-3 text-left transition-all ${
                  formData.relationship_type === opt.value
                    ? "border-black bg-black text-white"
                    : "border-black/10 hover:border-black/30"
                }`}
              >
                <p className="font-semibold text-sm">{opt.label}</p>
                <p className={`text-xs mt-0.5 ${
                  formData.relationship_type === opt.value ? "text-white/70" : "text-black/40"
                }`}>{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Star Rating */}
        <div>
          <Label>Overall Rating *</Label>
          <div className="flex items-center gap-1 mt-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setFormData({ ...formData, star_rating: star })}
                className="p-0.5 transition-transform hover:scale-110"
              >
                <Star
                  className={`w-7 h-7 ${
                    star <= formData.star_rating
                      ? "fill-amber-400 text-amber-400"
                      : "text-black/20"
                  }`}
                />
              </button>
            ))}
            {formData.star_rating > 0 && (
              <span className="ml-2 text-sm text-black/50">
                {["Terrible","Poor","Average","Good","Excellent"][formData.star_rating - 1]}
              </span>
            )}
          </div>
        </div>

        {/* Endorsement Title */}
        <div>
          <Label>Headline</Label>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g., Outstanding digital strategy work"
          />
        </div>

        {/* Endorsement Text */}
        <div>
          <Label>Your Endorsement *</Label>
          <Textarea
            value={formData.endorsement_text}
            onChange={(e) => setFormData({ ...formData, endorsement_text: e.target.value })}
            placeholder="Share what made this vendor exceptional and why you'd recommend them..."
            rows={5}
          />
        </div>

        {/* Project Details */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label>Your Organization/Campaign</Label>
            <Input
              value={formData.endorser_org}
              onChange={(e) => setFormData({ ...formData, endorser_org: e.target.value })}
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
            <strong>Endorsements only:</strong> This platform is for positive recommendations. Your endorsement will be reviewed before being published, and verified projects may receive a special badge.
          </p>
        </div>

        <Button
          onClick={() => submitReview.mutate()}
          disabled={submitReview.isPending}
          className="w-full bg-black text-white hover:bg-black/80"
        >
          Submit Endorsement
        </Button>
      </CardContent>
    </Card>
  );
}