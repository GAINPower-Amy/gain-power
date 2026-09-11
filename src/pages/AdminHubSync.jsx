import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import PageMeta from "@/components/shared/PageMeta";
import { RefreshCw, RotateCcw, Database, CheckCircle2, XCircle, MinusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const STATUS_STYLE = {
  success: { icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50", label: "Success" },
  failed: { icon: XCircle, color: "text-red-600", bg: "bg-red-50", label: "Failed" },
  skipped: { icon: MinusCircle, color: "text-amber-600", bg: "bg-amber-50", label: "Skipped" }
};

export default function AdminHubSync() {
  const queryClient = useQueryClient();
  const [backfilling, setBackfilling] = useState(false);
  const [backfillResult, setBackfillResult] = useState(null);

  const { data: attempts = [], isLoading } = useQuery({
    queryKey: ["hub-sync-attempts"],
    queryFn: async () => {
      const rows = await base44.entities.HubSyncAttempt.filter({}, "-attempted_at", 100);
      return rows;
    }
  });

  const retryMutation = useMutation({
    mutationFn: async (attempt) => {
      return base44.functions.invoke("hubSync", {
        action_type: attempt.action_type,
        source_record_id: attempt.source_record_id,
        entity_name: attempt.entity_name
      });
    },
    onSuccess: () => {
      toast.success("Retry dispatched");
      queryClient.invalidateQueries({ queryKey: ["hub-sync-attempts"] });
    },
    onError: (e) => toast.error("Retry failed: " + (e?.message || "unknown"))
  });

  const handleBackfill = async () => {
    setBackfilling(true);
    setBackfillResult(null);
    try {
      const res = await base44.functions.invoke("hubBackfill", { limit: 100 });
      setBackfillResult(res.data);
      toast.success(`Backfill pushed ${res.data?.total || 0} records`);
      queryClient.invalidateQueries({ queryKey: ["hub-sync-attempts"] });
    } catch (e) {
      toast.error("Backfill failed: " + (e?.message || "unknown"));
    } finally {
      setBackfilling(false);
    }
  };

  const counts = attempts.reduce((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <PageMeta title="Hub Sync | GAIN Power" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight">GAINiverse Hub Sync</h1>
          <p className="text-sm text-black/50 mt-1">Engagement events pushed to the central hub CRM.</p>
        </div>
        <Button onClick={handleBackfill} disabled={backfilling} className="rounded-full">
          <Database className="w-4 h-4 mr-2" />
          {backfilling ? "Backfilling…" : "Backfill History"}
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        {["success", "failed", "skipped"].map((s) => {
          const style = STATUS_STYLE[s];
          const Icon = style.icon;
          return (
            <div key={s} className={`rounded-2xl border p-5 ${style.bg} border-black/5`}>
              <div className="flex items-center gap-2">
                <Icon className={`w-5 h-5 ${style.color}`} />
                <span className="text-sm font-semibold text-black/60">{style.label}</span>
              </div>
              <p className="text-3xl font-black mt-2">{counts[s] || 0}</p>
            </div>
          );
        })}
      </div>

      {backfillResult && (
        <div className="rounded-2xl bg-blue-50 border border-blue-100 p-5 mb-8 text-sm">
          <p className="font-semibold mb-2">Backfill complete — {backfillResult.total} records pushed</p>
          <div className="flex flex-wrap gap-3 text-black/70">
            {Object.entries(backfillResult.categories || {}).map(([k, v]) => (
              <span key={k} className="bg-white px-3 py-1 rounded-full border border-black/5">{k}: {v}</span>
            ))}
          </div>
          {backfillResult.hasMore && <p className="text-amber-700 mt-2">More records remain — click Backfill again to push the next batch.</p>}
        </div>
      )}

      <div className="rounded-2xl border border-black/10 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-black/10 bg-black/[0.02]">
          <h2 className="font-bold text-sm uppercase tracking-wide">Recent Sync Attempts</h2>
          <Button variant="ghost" size="sm" onClick={() => queryClient.invalidateQueries({ queryKey: ["hub-sync-attempts"] })}>
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
        {isLoading ? (
          <div className="p-10 text-center text-black/40 text-sm">Loading…</div>
        ) : attempts.length === 0 ? (
          <div className="p-10 text-center text-black/40 text-sm">No sync attempts yet. Events will appear here as they fire.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-black/[0.02] text-black/50 text-xs uppercase tracking-wide">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">Status</th>
                  <th className="text-left px-4 py-3 font-semibold">Action</th>
                  <th className="text-left px-4 py-3 font-semibold">Entity</th>
                  <th className="text-left px-4 py-3 font-semibold">Email</th>
                  <th className="text-left px-4 py-3 font-semibold">Detail</th>
                  <th className="text-left px-4 py-3 font-semibold">When</th>
                  <th className="text-left px-4 py-3 font-semibold">Backfill</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((a) => {
                  const style = STATUS_STYLE[a.status] || STATUS_STYLE.failed;
                  const Icon = style.icon;
                  return (
                    <tr key={a.id} className="border-t border-black/5">
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-semibold ${style.bg} ${style.color}`}>
                          <Icon className="w-3.5 h-3.5" />{style.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{a.action_type}</td>
                      <td className="px-4 py-3 text-black/60">{a.entity_name}</td>
                      <td className="px-4 py-3 text-black/60">{a.email || "—"}</td>
                      <td className="px-4 py-3 text-black/60 max-w-[200px] truncate">{a.action_detail || a.error_message || "—"}</td>
                      <td className="px-4 py-3 text-black/40 text-xs">{a.attempted_at ? new Date(a.attempted_at).toLocaleString() : "—"}</td>
                      <td className="px-4 py-3 text-black/40 text-xs">{a.is_backfill ? "Yes" : ""}</td>
                      <td className="px-4 py-3 text-right">
                        {a.status === "failed" && (
                          <Button size="sm" variant="outline" disabled={retryMutation.isPending} onClick={() => retryMutation.mutate(a)} className="rounded-full">
                            <RotateCcw className="w-3.5 h-3.5 mr-1" />Retry
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}