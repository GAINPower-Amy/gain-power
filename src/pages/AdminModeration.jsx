import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Shield, Flag, CheckCircle2, XCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import RfpReviewQueue, { RFP_REVIEW_KEY } from "@/components/admin/RfpReviewQueue";

export default function AdminModeration() {
  const qc = useQueryClient();
  const [tab, setTab] = useState(() => new URLSearchParams(window.location.search).get("tab") === "rfps" ? "rfps" : "recommendations");
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then((me) => {
      if (me?.role !== "admin" && me?.role !== "moderator") {
        base44.auth.redirectToLogin();
        return;
      }
      setUser(me);
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  const flaggedQ = useQuery({
    queryKey: ["mod-flagged-posts"],
    queryFn: () => base44.entities.MemberPost.filter({ status: "pending_approval" }, "-created_date", 100),
    enabled: !!user,
  });

  const reportsQ = useQuery({
    queryKey: ["mod-reports"],
    queryFn: () => base44.entities.Report.filter({ status: "pending" }, "-created_date", 100),
    enabled: !!user,
  });

  const recommendationsQ = useQuery({
    queryKey: ["mod-recommendations"],
    queryFn: () => base44.entities.Recommendation.filter({ status: "pending" }, "-created_date", 100),
    enabled: !!user,
  });

  // RFPs in review are readable and decidable by admins only, not moderators.
  const isAdmin = user?.role === "admin";
  const rfpsQ = useQuery({
    queryKey: RFP_REVIEW_KEY,
    queryFn: () => base44.entities.RFP.filter({ status: "pending_review" }, "submitted_at", 100),
    enabled: isAdmin,
  });

  const recommendationIds = (recommendationsQ.data || []).map((r) => r.id);
  const verificationsQ = useQuery({
    queryKey: ["mod-recommendation-verifications", recommendationIds.join(",")],
    queryFn: async () => {
      if (!recommendationIds.length) return [];
      const lists = await Promise.all(recommendationIds.map((id) => base44.entities.RecommendationVerification.filter({ recommendation_id: id }, null, 1)));
      return lists.flat();
    },
    enabled: !!user && recommendationIds.length > 0,
  });

  const approvePost = async (id) => {
    await base44.entities.MemberPost.update(id, {
      status: "published",
      published_at: new Date().toISOString(),
      moderation_reason: ""
    });
    qc.invalidateQueries({ queryKey: ["mod-flagged-posts"] });
    toast.success("Post approved & published");
  };
  const denyPost = async (id) => {
    await base44.entities.MemberPost.update(id, { status: "denied" });
    qc.invalidateQueries({ queryKey: ["mod-flagged-posts"] });
    toast.success("Post denied");
  };
  const deletePost = async (id) => {
    if (!confirm("Delete this post permanently?")) return;
    await base44.entities.MemberPost.delete(id);
    qc.invalidateQueries({ queryKey: ["mod-flagged-posts"] });
    toast.success("Post deleted");
  };
  const resolveReport = async (id, status) => {
    await base44.entities.Report.update(id, { status });
    qc.invalidateQueries({ queryKey: ["mod-reports"] });
    toast.success("Report marked " + status);
  };

  const moderateRecommendation = async (recommendation, action) => {
    await base44.functions.invoke("moderateRecommendation", {
      recommendation_id: recommendation.id,
      action,
    });
    toast.success(action === "publish" ? "Recommendation verified and published" : "Recommendation rejected");
    qc.invalidateQueries({ queryKey: ["mod-recommendations"] });
    qc.invalidateQueries({ queryKey: ["mod-recommendation-verifications"] });
  };

  if (!user) return null;

  const flagged = flaggedQ.data || [];
  const reports = reportsQ.data || [];
  const recommendations = recommendationsQ.data || [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
          <Shield className="w-5 h-5 text-red-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Moderation Queue</h1>
          <p className="text-sm text-black/40">Recommendations, RFPs, flagged posts and member reports awaiting review</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setTab("recommendations")} className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${tab === "recommendations" ? "bg-black text-white border-black" : "border-black/15 text-black/50 hover:border-black/30"}`}>Recommendations ({recommendations.length})</button>
        <button onClick={() => setTab("flagged")} className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${tab === "flagged" ? "bg-black text-white border-black" : "border-black/15 text-black/50 hover:border-black/30"}`}>AI-Flagged ({flagged.length})</button>
        <button onClick={() => setTab("reports")} className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${tab === "reports" ? "bg-black text-white border-black" : "border-black/15 text-black/50 hover:border-black/30"}`}>Member Reports ({reports.length})</button>
        {isAdmin && <button onClick={() => setTab("rfps")} className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${tab === "rfps" ? "bg-black text-white border-black" : "border-black/15 text-black/50 hover:border-black/30"}`}>RFPs ({(rfpsQ.data || []).length})</button>}
      </div>

      {tab === "rfps" && isAdmin ? (
        <RfpReviewQueue query={rfpsQ} />
      ) : tab === "recommendations" ? (
        recommendationsQ.isLoading ? <div className="text-black/30 py-10">Loading…</div> : recommendations.length === 0 ? <div className="text-center py-20 text-black/30">No recommendations awaiting review.</div> : (
          <div className="space-y-4">
            {recommendations.map((r) => {
              const v = (verificationsQ.data || []).find((item) => item.recommendation_id === r.id);
              return <div key={r.id} className="border border-blue-200 bg-blue-50/20 rounded-2xl p-5">
                <div className="flex flex-wrap gap-2 mb-2"><Badge className="bg-blue-100 text-blue-800">Pending recommendation</Badge><Badge variant="outline">{r.relationship_type?.replace(/_/g, " ")}</Badge><Badge variant="outline">{r.visibility?.replace(/_/g, " ")}</Badge></div>
                {v && <div className="text-xs text-black/55 mb-3"><strong>{v.recommender_name || v.recommender_email}</strong>{v.recommender_title ? ` · ${v.recommender_title}` : ""}{v.recommender_org ? ` · ${v.recommender_org}` : ""}<br/><span className="text-black/40">{v.recommender_email}</span><div className="mt-2 flex flex-wrap gap-2"><Badge variant="outline">{v.direct_experience_attested ? "Direct experience attested" : "Attestation missing"}</Badge><Badge variant="outline">{v.verification_contact_allowed === false ? "Do not contact" : "Verification contact allowed"}</Badge></div></div>}
                {r.headline && <h3 className="font-semibold mb-1">{r.headline}</h3>}
                <p className="text-sm text-black/75 whitespace-pre-wrap">{r.recommendation_text}</p>
                <p className="text-xs text-black/45 mt-3">{[r.project_type, r.client_type?.replace(/_/g, " "), r.cycle_year, r.region].filter(Boolean).join(" · ")}</p>
                <div className="flex flex-wrap gap-2 mt-4"><Button size="sm" onClick={() => moderateRecommendation(r, "publish")} className="bg-green-600 hover:bg-green-700 text-white"><CheckCircle2 className="w-3.5 h-3.5 mr-1"/>Verify &amp; Publish</Button><Button size="sm" variant="outline" onClick={() => moderateRecommendation(r, "reject")}><XCircle className="w-3.5 h-3.5 mr-1"/>Reject</Button></div>
              </div>;
            })}
          </div>
        )
      ) : tab === "flagged" ? (
        flaggedQ.isLoading ? (
          <div className="text-black/30 py-10">Loading…</div>
        ) : flagged.length === 0 ? (
          <div className="text-center py-20 text-black/30">No flagged posts. All clear.</div>
        ) : (
          <div className="space-y-3">
            {flagged.map((p) => (
              <div key={p.id} className="border border-red-200 bg-red-50/30 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Badge className="bg-amber-100 text-amber-800">AI-Flagged</Badge>
                  <span className="text-xs text-black/40">{p.author_name} · {p.author_email}</span>
                </div>
                {p.moderation_reason && (
                  <p className="text-xs text-red-600 mb-2">Reason: {p.moderation_reason}</p>
                )}
                <p className="text-sm text-black/80 whitespace-pre-line mb-3">{p.body}</p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" onClick={() => approvePost(p.id)} className="bg-green-600 hover:bg-green-700 text-white h-8">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Approve & Publish
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => denyPost(p.id)} className="h-8 border-black/15">
                    <XCircle className="w-3.5 h-3.5 mr-1" /> Deny
                  </Button>
                  {user?.role === "admin" && (
                    <Button size="sm" variant="ghost" onClick={() => deletePost(p.id)} className="h-8 text-red-600 hover:bg-red-50">
                      <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        reportsQ.isLoading ? (
          <div className="text-black/30 py-10">Loading…</div>
        ) : reports.length === 0 ? (
          <div className="text-center py-20 text-black/30">No pending reports.</div>
        ) : (
          <div className="space-y-3">
            {reports.map((r) => (
              <div key={r.id} className="border border-black/8 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <Flag className="w-4 h-4 text-red-500" />
                  <Badge variant="outline" className="capitalize">{(r.reason || "").replace(/_/g, " ")}</Badge>
                  <span className="text-xs text-black/40">{r.content_type} · {new Date(r.created_date).toLocaleString()}</span>
                </div>
                <p className="text-xs text-black/40 mb-1">Reported by {r.reporter_name || r.reporter_email || "a member"}</p>
                {r.content_preview && (
                  <p className="text-sm text-black/70 whitespace-pre-line mb-2 bg-black/[0.02] rounded-lg p-2">"{r.content_preview}"</p>
                )}
                {r.notes && <p className="text-xs text-black/50 italic">Notes: {r.notes}</p>}
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="outline" onClick={() => resolveReport(r.id, "actioned")} className="h-8 border-black/15">
                    Mark Actioned
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => resolveReport(r.id, "dismissed")} className="h-8 text-black/50">
                    Dismiss
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}