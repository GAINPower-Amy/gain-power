import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Check, X, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

const RELATIONSHIP_LABELS = {
  paid_client: "Paid client",
  organization_hired: "Organization hired them",
  collaborator: "Collaborator",
  partner: "Partner",
  subcontractor: "Subcontractor / prime",
  colleague: "Professional colleague",
  used_product: "Product / platform client",
  other: "Other",
};

export default function OrgRecommendations() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const authed = await base44.auth.isAuthenticated();
        if (!authed) return base44.auth.redirectToLogin();
        setUser(await base44.auth.me());
      } catch {
        setUser(null);
      }
    })();
  }, []);

  const { data: managed = [], isLoading: orgsLoading } = useQuery({
    queryKey: ["org-review-my-orgs", user?.id],
    queryFn: async () => {
      const res = await base44.functions.invoke("getMyOrganizations", {});
      return (res?.data || res)?.organizations || [];
    },
    enabled: !!user,
  });

  const orgs = managed.map((item) => item.organization).filter(Boolean);
  const orgIds = orgs.map((org) => org.id).join(",");

  const { data: pending = [], isLoading: pendingLoading } = useQuery({
    queryKey: ["org-pending-recommendations", orgIds],
    queryFn: async () => {
      const lists = await Promise.all(
        orgs.map(async (org) => {
          const res = await base44.functions.invoke("orgReviewRecommendations", { action: "list", org_id: org.id });
          return (res?.data || res)?.recommendations || [];
        })
      );
      return lists.flat();
    },
    enabled: orgs.length > 0,
  });

  const decide = async (rec, decision) => {
    setBusyId(rec.id);
    try {
      await base44.functions.invoke("orgReviewRecommendations", {
        action: "decide",
        org_id: rec.org_id,
        recommendation_id: rec.id,
        decision,
      });
      queryClient.invalidateQueries({ queryKey: ["org-pending-recommendations"] });
      toast.success(decision === "publish" ? "Recommendation approved and published." : "Recommendation declined.");
    } catch (error) {
      toast.error(error?.response?.data?.error || error?.message || "Unable to update this recommendation.");
    } finally {
      setBusyId(null);
    }
  };

  if (!user || orgsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="font-display text-4xl uppercase text-black">Recommendations</h1>
      <p className="text-sm text-black/60 mt-2 max-w-2xl">
        Positive recommendations wait for your approval before they appear on your profile. Concerns go to GAIN Power for
        review, and your organization cannot remove them.
      </p>

      {orgs.length === 0 ? (
        <p className="mt-8 text-black/50">You don't manage any organizations yet.</p>
      ) : pendingLoading ? (
        <div className="mt-8 flex items-center justify-center py-16">
          <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" />
        </div>
      ) : pending.length === 0 ? (
        <p className="mt-8 text-black/50">Nothing is waiting for your review.</p>
      ) : (
        <div className="mt-8 space-y-4">
          {pending.map((rec) => {
            const isConcern = rec.sentiment !== "positive";
            return (
              <Card key={rec.id}>
                <CardContent className="p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className={isConcern ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}>
                      {isConcern ? "Concern" : "Positive"}
                    </Badge>
                    <span className="text-xs text-black/45">{rec.org_name}</span>
                    {rec.relationship_type && (
                      <span className="text-xs text-black/45">
                        · {RELATIONSHIP_LABELS[rec.relationship_type] || rec.relationship_type}
                      </span>
                    )}
                  </div>
                  {rec.headline && <h3 className="font-semibold text-black mt-3">{rec.headline}</h3>}
                  <p className="text-sm text-black/70 mt-2 whitespace-pre-line">{rec.recommendation_text}</p>
                  {rec.public_recommender_name && (
                    <p className="text-xs text-black/45 mt-3">
                      From {rec.public_recommender_name}
                      {rec.public_recommender_org ? `, ${rec.public_recommender_org}` : ""}
                    </p>
                  )}

                  {isConcern ? (
                    <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                      <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
                      With GAIN Power for review. Concerns cannot be removed by the provider.
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button
                        onClick={() => decide(rec, "publish")}
                        disabled={busyId === rec.id}
                        className="rounded-full bg-green-600 hover:bg-green-700"
                      >
                        <Check className="w-4 h-4 mr-1" /> Approve and publish
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => decide(rec, "decline")}
                        disabled={busyId === rec.id}
                        className="rounded-full"
                      >
                        <X className="w-4 h-4 mr-1" /> Decline
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}