import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Shield, Flag, CheckCircle2, XCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function AdminModeration() {
  const qc = useQueryClient();
  const [tab, setTab] = useState("flagged");

  const flaggedQ = useQuery({
    queryKey: ["mod-flagged-posts"],
    queryFn: () => base44.entities.MemberPost.filter({ status: "pending_approval" }, "-created_date", 100),
  });

  const reportsQ = useQuery({
    queryKey: ["mod-reports"],
    queryFn: () => base44.entities.Report.filter({ status: "pending" }, "-created_date", 100),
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

  const flagged = flaggedQ.data || [];
  const reports = reportsQ.data || [];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
          <Shield className="w-5 h-5 text-red-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Moderation Queue</h1>
          <p className="text-sm text-black/40">AI-flagged posts and member reports awaiting review</p>
        </div>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setTab("flagged")}
          className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${tab === "flagged" ? "bg-black text-white border-black" : "border-black/15 text-black/50 hover:border-black/30"}`}
        >
          AI-Flagged ({flagged.length})
        </button>
        <button
          onClick={() => setTab("reports")}
          className={`px-4 py-2 rounded-full text-xs font-bold border transition-colors ${tab === "reports" ? "bg-black text-white border-black" : "border-black/15 text-black/50 hover:border-black/30"}`}
        >
          Member Reports ({reports.length})
        </button>
      </div>

      {tab === "flagged" ? (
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
                  <Button size="sm" variant="ghost" onClick={() => deletePost(p.id)} className="h-8 text-red-600 hover:bg-red-50">
                    <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                  </Button>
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