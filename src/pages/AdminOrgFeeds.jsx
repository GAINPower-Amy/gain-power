import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Rss, CheckCircle2, XCircle, RefreshCw, ExternalLink, Clock, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const FEED_TYPE_LABELS = {
  greenhouse: "Greenhouse",
  lever: "Lever",
  rippling: "Rippling",
  ym_careers: "YM Careers",
  workable: "Workable",
  custom_html: "Custom HTML"
};

export default function AdminOrgFeeds() {
  const [user, setUser] = useState(null);
  const [syncingAll, setSyncingAll] = useState(false);
  const qc = useQueryClient();

  useEffect(() => {
    base44.auth.me().then((u) => {
      if (u?.role === "admin") setUser(u);
    });
  }, []);

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ["admin-org-feeds"],
    queryFn: () => base44.entities.Organization.list("-created_date", 1000),
    enabled: !!user
  });

  const feedOrgs = orgs
    .filter((o) => o.careers_feed_status && o.careers_feed_status !== "none")
    .sort((a, b) => {
      const rank = { pending: 0, approved: 1, rejected: 2 };
      return (rank[a.careers_feed_status] ?? 3) - (rank[b.careers_feed_status] ?? 3);
    });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Organization.update(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-org-feeds"] })
  });

  const approve = (o) => {
    updateMutation.mutate(
      { id: o.id, data: { careers_feed_status: "approved", careers_feed_last_error: "" } },
      { onSuccess: () => toast.success(`Approved feed for ${o.org_name}`) }
    );
  };

  const reject = (o) => {
    const reason = window.prompt("Reason for rejecting this feed (shown to the org):", "");
    if (reason === null) return;
    updateMutation.mutate(
      { id: o.id, data: { careers_feed_status: "rejected", careers_feed_last_error: reason || "Not specified" } },
      { onSuccess: () => toast.success(`Rejected feed for ${o.org_name}`) }
    );
  };

  const syncOne = async (o) => {
    try {
      const res = await base44.functions.invoke("syncOrgJobs", { org_id: o.id });
      const r = res?.data?.results?.[0] || {};
      if (r.error) toast.error(`${o.org_name}: ${r.error}`);
      else toast.success(`${o.org_name}: +${r.added || 0} new (${r.found || 0} found)`);
      qc.invalidateQueries({ queryKey: ["admin-org-feeds"] });
    } catch (e) {
      toast.error("Sync failed: " + (e?.response?.data?.error || e?.message || "error"));
    }
  };

  const syncAll = async () => {
    setSyncingAll(true);
    try {
      const res = await base44.functions.invoke("syncOrgJobs", {});
      const results = res?.data?.results || [];
      const ok = results.filter((r) => !r.error && !r.skipped).length;
      toast.success(`Synced ${ok} org feed(s)`);
      qc.invalidateQueries({ queryKey: ["admin-org-feeds"] });
    } catch (e) {
      toast.error("Sync failed: " + (e?.response?.data?.error || e?.message || "error"));
    }
    setSyncingAll(false);
  };

  if (!user) return <div className="p-10 text-center text-black/40">Loading admin…</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Rss className="w-6 h-6 text-[#144fd9]" />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Organization Job Feeds</h1>
            <p className="text-black/50 text-sm">Approve org careers-site feeds and sync jobs automatically.</p>
          </div>
        </div>
        <Button onClick={syncAll} disabled={syncingAll} className="rounded-full">
          <RefreshCw className={`w-4 h-4 mr-2 ${syncingAll ? "animate-spin" : ""}`} />
          {syncingAll ? "Syncing…" : "Sync all approved"}
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white border border-black/8 rounded-xl p-4">
          <p className="text-xs font-semibold text-black/40 uppercase">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{feedOrgs.filter((o) => o.careers_feed_status === "pending").length}</p>
        </div>
        <div className="bg-white border border-black/8 rounded-xl p-4">
          <p className="text-xs font-semibold text-black/40 uppercase">Approved</p>
          <p className="text-2xl font-bold text-green-600">{feedOrgs.filter((o) => o.careers_feed_status === "approved").length}</p>
        </div>
        <div className="bg-white border border-black/8 rounded-xl p-4">
          <p className="text-xs font-semibold text-black/40 uppercase">Rejected</p>
          <p className="text-2xl font-bold text-red-600">{feedOrgs.filter((o) => o.careers_feed_status === "rejected").length}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-black/40">Loading…</div>
      ) : feedOrgs.length === 0 ? (
        <div className="text-center py-20 border border-black/8 rounded-2xl">
          <Rss className="w-12 h-12 text-black/10 mx-auto" />
          <p className="mt-4 text-black/40">No organizations have submitted a careers feed yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {feedOrgs.map((o) => {
            const planPaid = ["small", "medium", "large", "organization_member", "talent_partner", "leadership_partner", "leadership_circle", "infrastructure_partner"].includes(o.membership_plan);
            const syncActive = planPaid && o.spider_included && (!o.careers_sync_expires_at || new Date(o.careers_sync_expires_at) > new Date());
            return (
              <div key={o.id} className="border border-black/8 rounded-xl p-5 bg-white">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link to={`/org/${o.slug || o.id}`} className="font-semibold hover:underline">
                        {o.org_name}
                      </Link>
                      <Badge variant="outline" className="text-[10px]">
                        {o.membership_plan || "none"}
                      </Badge>
                      <Badge variant="outline" className="text-[10px]">
                        {FEED_TYPE_LABELS[o.careers_feed_type] || o.careers_feed_type}
                      </Badge>
                      {o.careers_feed_status === "pending" && (
                        <Badge className="text-[10px] bg-yellow-50 text-yellow-700"><Clock className="w-3 h-3 mr-1" />Pending</Badge>
                      )}
                      {o.careers_feed_status === "approved" && (
                        <Badge className="text-[10px] bg-green-50 text-green-700"><CheckCircle2 className="w-3 h-3 mr-1" />Approved</Badge>
                      )}
                      {o.careers_feed_status === "rejected" && (
                        <Badge className="text-[10px] bg-red-50 text-red-700"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>
                      )}
                    </div>
                    <a
                      href={o.careers_feed_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-[#144fd9] hover:underline mt-1 inline-flex items-center gap-1 break-all"
                    >
                      <ExternalLink className="w-3 h-3 shrink-0" />
                      {o.careers_feed_url}
                    </a>
                    {o.careers_feed_submitted_at && (
                      <p className="text-[11px] text-black/40 mt-1">
                        Submitted {new Date(o.careers_feed_submitted_at).toLocaleString()}
                        {o.careers_feed_last_sync_at ? ` · Last sync ${new Date(o.careers_feed_last_sync_at).toLocaleString()}` : ""}
                        {` · ${o.careers_feed_job_count || 0}/${o.careers_sync_active_job_limit || "—"} active jobs`}
                        {o.careers_sync_expires_at ? ` · Sync ends ${new Date(o.careers_sync_expires_at).toLocaleDateString()}` : ""}
                      </p>
                    )}
                    {o.careers_feed_last_error && (
                      <p className="text-[11px] text-red-500 mt-1">
                        {o.careers_feed_status === "rejected" ? "Reason: " : "Error: "}
                        {o.careers_feed_last_error}
                      </p>
                    )}
                    {!syncActive && (
                      <p className="text-[11px] text-orange-500 mt-1">⚠ Careers Page Sync is inactive, expired, or not included.</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {o.careers_feed_status === "pending" && (
                      <>
                        <Button size="sm" className="rounded-full" onClick={() => approve(o)} disabled={updateMutation.isPending}>
                          Approve
                        </Button>
                        <Button size="sm" variant="outline" className="rounded-full text-red-600" onClick={() => reject(o)} disabled={updateMutation.isPending}>
                          Reject
                        </Button>
                      </>
                    )}
                    {o.careers_feed_status === "approved" && (
                      <Button size="sm" variant="outline" className="rounded-full" onClick={() => syncOne(o)}>
                        <RefreshCw className="w-3 h-3 mr-1" /> Sync
                      </Button>
                    )}
                    {o.careers_feed_status === "rejected" && (
                      <Button size="sm" variant="outline" className="rounded-full" onClick={() => approve(o)} disabled={updateMutation.isPending}>
                        Re-approve
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}