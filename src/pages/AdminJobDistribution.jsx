import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, Navigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import moment from "moment";

const CHANNELS = [
  { id: "substack", label: "Substack" },
  { id: "social", label: "Socials" },
  { id: "syndication", label: "Syndication" },
];

// Staff queue for manual job distribution: jobs an org is entitled to have promoted
// by hand (Substack, socials, wider syndication). Staff post, tick what they did, and
// mark it posted so nothing falls through the cracks.
function Row({ d, job, onSaved }) {
  const [channels, setChannels] = useState(d.channels_posted || []);
  const [notes, setNotes] = useState(d.notes || "");
  const [busy, setBusy] = useState(false);

  const toggle = (id) => setChannels((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  const save = async (status) => {
    if (status === "posted" && channels.length === 0) {
      toast.error("Tick at least one channel you posted to.");
      return;
    }
    setBusy(true);
    try {
      const me = await base44.auth.me();
      const patch = { status, channels_posted: channels, notes };
      if (status === "posted") {
        patch.posted_at = new Date().toISOString();
        patch.posted_by_email = me?.email;
      }
      await base44.entities.JobDistribution.update(d.id, patch);
      toast.success(status === "posted" ? "Marked as posted" : status === "cancelled" ? "Cancelled" : "Saved");
      onSaved();
    } catch (e) {
      toast.error("Could not save");
    }
    setBusy(false);
  };

  const live = job?.status === "published";
  const open = d.status === "requested";

  return (
    <div className="border border-black/10 rounded-xl p-4 bg-white">
      <div className="flex flex-wrap items-start gap-3 justify-between">
        <div className="min-w-0">
          <Link to={createPageUrl("JobDetail") + `?id=${d.job_id}`} className="font-semibold hover:underline">
            {d.job_title || "Untitled job"}
          </Link>
          <p className="text-sm text-black/60">{d.org_name || "-"}</p>
          <p className="text-xs text-black/40 mt-1">
            Requested {d.requested_at ? moment(d.requested_at).format("MMM D, YYYY") : "-"}
            {d.requested_by_email ? ` by ${d.requested_by_email}` : ""} · {d.origin || "-"}
          </p>
        </div>
        <div className="flex gap-2 items-center">
          {job && (
            <Badge variant="outline" className={live ? "border-green-500 text-green-700 bg-green-50" : "border-amber-500 text-amber-700 bg-amber-50"}>
              {live ? "Job is live" : `Job ${job.status}`}
            </Badge>
          )}
          <Badge variant="outline">{d.status}</Badge>
        </div>
      </div>

      {open && !live && job && (
        <p className="text-xs text-amber-700 mt-2">This job is no longer live. Consider cancelling instead of posting it.</p>
      )}

      <div className="flex flex-wrap items-center gap-4 mt-3">
        {CHANNELS.map((c) => (
          <label key={c.id} className="flex items-center gap-2 text-sm">
            <Checkbox checked={channels.includes(c.id)} onCheckedChange={() => toggle(c.id)} disabled={!open} />
            {c.label}
          </label>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mt-3">
        <Input className="flex-1 min-w-[220px]" placeholder="Notes or links to the posts" value={notes} onChange={(e) => setNotes(e.target.value)} />
        {open ? (
          <>
            <Button disabled={busy} className="rounded-full bg-black text-white hover:bg-black/80" onClick={() => save("posted")}>Mark posted</Button>
            <Button disabled={busy} variant="outline" className="rounded-full" onClick={() => save("cancelled")}>Cancel</Button>
          </>
        ) : (
          <Button disabled={busy} variant="outline" className="rounded-full" onClick={() => save(d.status)}>Save notes</Button>
        )}
      </div>
      {d.status === "posted" && d.posted_at && (
        <p className="text-xs text-black/40 mt-2">Posted {moment(d.posted_at).format("MMM D, YYYY")}{d.posted_by_email ? ` by ${d.posted_by_email}` : ""}</p>
      )}
    </div>
  );
}

export default function AdminJobDistribution() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("requested");
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then((u) => setUser(u));
  }, []);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["admin-job-distribution"],
    queryFn: () => base44.entities.JobDistribution.list("-created_date", 500),
    enabled: user?.role === "admin",
  });

  const jobIds = Array.from(new Set(items.map((d) => d.job_id).filter(Boolean)));
  const { data: jobs = [] } = useQuery({
    queryKey: ["admin-job-distribution-jobs", jobIds.join(",")],
    queryFn: () => (jobIds.length ? base44.entities.Job.filter({ id: { $in: jobIds } }, null, 500) : []),
    enabled: user?.role === "admin" && jobIds.length > 0,
  });
  const jobById = Object.fromEntries(jobs.map((j) => [j.id, j]));

  if (!user) return null;
  if (user.role !== "admin") return <Navigate to="/" />;

  const shown = items.filter((d) => d.status === tab);
  const counts = {
    requested: items.filter((d) => d.status === "requested").length,
    posted: items.filter((d) => d.status === "posted").length,
    cancelled: items.filter((d) => d.status === "cancelled").length,
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-3xl font-bold">Admin: Job Distribution</h1>
        <div className="flex gap-4">
          <Link to={createPageUrl("AdminJobs")} className="text-sm text-black/50 hover:underline">Manage Jobs</Link>
          <Link to={createPageUrl("AdminDashboard")} className="text-sm text-black/50 hover:underline">Back to Admin Dashboard</Link>
        </div>
      </div>
      <p className="text-black/60 mb-6">Jobs promoted by hand to Substack, socials and wider syndication. Work the Requested tab, then mark each one posted.</p>

      <div className="flex gap-2 mb-6">
        {["requested", "posted", "cancelled"].map((t) => (
          <Button key={t} variant={tab === t ? "default" : "outline"} className="rounded-full capitalize" onClick={() => setTab(t)}>
            {t} ({counts[t]})
          </Button>
        ))}
      </div>

      <div className="space-y-3">
        {shown.map((d) => (
          <Row key={d.id + d.status} d={d} job={jobById[d.job_id]} onSaved={() => queryClient.invalidateQueries({ queryKey: ["admin-job-distribution"] })} />
        ))}
        {shown.length === 0 && !isLoading && (
          <div className="text-center py-16 border border-dashed border-black/15 rounded-2xl text-black/50">Nothing in {tab}.</div>
        )}
      </div>
    </div>
  );
}
