import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Rss, RefreshCw, CheckCircle2, Clock, XCircle, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { createPageUrl } from "@/utils";

const PAID_PLANS = [
  "small", "medium", "large", "organization_member", "talent_partner",
  "leadership_partner", "leadership_circle", "infrastructure_partner"
];

const FEED_TYPES = [
  { value: "greenhouse", label: "Greenhouse (JSON board API)" },
  { value: "lever", label: "Lever (JSON postings API)" },
  { value: "rippling", label: "Rippling ATS (HTML page)" },
  { value: "ym_careers", label: "YM Careers (HTML feed)" },
  { value: "workable", label: "Workable (HTML page)" },
  { value: "custom_html", label: "RSS / Atom / XML feed or custom careers page" }
];

const STATUS_META = {
  none: { label: "Not set up", icon: Rss, cls: "bg-black/5 text-black/50" },
  pending: { label: "Pending approval", icon: Clock, cls: "bg-yellow-50 text-yellow-700" },
  approved: { label: "Approved", icon: CheckCircle2, cls: "bg-green-50 text-green-700" },
  rejected: { label: "Rejected", icon: XCircle, cls: "bg-red-50 text-red-700" }
};

export default function OrgCareersFeedCard({ org }) {
  const qc = useQueryClient();
  const isPaid = PAID_PLANS.includes(org.membership_plan);
  const [url, setUrl] = useState(org.careers_feed_url || "");
  const [type, setType] = useState(
    org.careers_feed_type && org.careers_feed_type !== "none" ? org.careers_feed_type : ""
  );
  const [syncing, setSyncing] = useState(false);

  const saveMutation = useMutation({
    mutationFn: (data) => base44.functions.invoke("submitOrgCareersFeed", {
      org_id: org.id,
      careers_feed_url: data.careers_feed_url,
      careers_feed_type: data.careers_feed_type,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["all-orgs-for-memberships"] });
      toast.success("Careers feed submitted — pending admin approval.");
    },
    onError: (e) => toast.error(e?.response?.data?.error || e?.message || "Could not save feed")
  });

  const handleSave = () => {
    if (!url.trim() || !type) {
      toast.error("Add a feed URL and select a feed type");
      return;
    }
    saveMutation.mutate({
      careers_feed_url: url.trim(),
      careers_feed_type: type,
    });
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await base44.functions.invoke("syncOrgJobs", { org_id: org.id });
      const added = res?.data?.results?.[0]?.added ?? 0;
      toast.success(`Synced ${added} new job${added === 1 ? "" : "s"}.`);
      qc.invalidateQueries({ queryKey: ["all-orgs-for-memberships"] });
    } catch (e) {
      toast.error("Sync failed: " + (e?.response?.data?.error || e?.message || "error"));
    }
    setSyncing(false);
  };

  const status = STATUS_META[org.careers_feed_status || "none"];

  if (!isPaid) {
    return (
      <div className="mt-4 rounded-xl border border-dashed border-[#12ccf7]/40 bg-[#12ccf7]/5 p-4 flex items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-[#12ccf7]/10 text-[#12ccf7] rounded-lg shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-semibold">Auto-sync jobs from your own careers site</p>
            <p className="text-xs text-black/50">A paid membership benefit. Connect your careers page, ATS, RSS, Atom, or XML feed and keep GAIN Power jobs updated automatically.</p>
          </div>
        </div>
        <Link to={createPageUrl("OrgMembershipUpgrade") + `?org_id=${org.id}`}>
          <Button size="sm" className="rounded-full bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 shrink-0">Upgrade</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-4 rounded-xl border border-black/10 bg-white p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Rss className="w-4 h-4 text-[#144fd9]" />
          <h4 className="text-sm font-semibold">Connect Your Careers Page</h4>
          <Badge className={`text-[10px] ${status.cls}`}>
            <status.icon className="w-3 h-3 mr-1" />{status.label}
          </Badge>
        </div>
        {org.careers_feed_status === "approved" && (
          <Button size="sm" variant="outline" className="rounded-full text-xs" disabled={syncing} onClick={handleSync}>
            <RefreshCw className={`w-3 h-3 mr-1 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Syncing…" : "Sync now"}
          </Button>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <Input
          placeholder="Paste your careers page, ATS feed, RSS, Atom, or XML URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <Select value={type} onValueChange={setType}>
          <SelectTrigger className="w-full"><SelectValue placeholder="Select feed type" /></SelectTrigger>
          <SelectContent>
            {FEED_TYPES.map((t) => (
              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between mt-3 gap-3">
        <p className="text-[11px] text-black/40">Post jobs once on your own site or ATS. After approval, GAIN Power can keep the listings synchronized automatically.</p>
        <Button size="sm" className="rounded-full shrink-0" disabled={saveMutation.isPending} onClick={handleSave}>
          {saveMutation.isPending ? "Saving…" : "Save feed"}
        </Button>
      </div>

      {org.careers_feed_last_sync_at && (
        <p className="text-[11px] text-black/40 mt-2">
          Last sync: {new Date(org.careers_feed_last_sync_at).toLocaleString()} · {org.careers_feed_job_count || 0} jobs
          {org.careers_feed_last_error && org.careers_feed_status !== "rejected" ? ` · ⚠ ${org.careers_feed_last_error}` : ""}
        </p>
      )}
      {org.careers_feed_status === "rejected" && org.careers_feed_last_error && (
        <p className="text-[11px] text-red-500 mt-1">Admin note: {org.careers_feed_last_error}</p>
      )}
    </div>
  );
}