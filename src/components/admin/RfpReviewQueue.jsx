import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

export const RFP_REVIEW_KEY = ["mod-rfps"];

const Detail = ({ label, children }) => (children ? (
  <div>
    <dt className="text-xs font-semibold text-black/60">{label}</dt>
    <dd className="text-sm text-black/80 whitespace-pre-wrap break-words">{children}</dd>
  </div>
) : null);

function RfpReviewCard({ rfp, vendorNames }) {
  const qc = useQueryClient();
  const [returning, setReturning] = useState(false);
  const [note, setNote] = useState("");

  const decide = useMutation({
    mutationFn: async (action) => {
      const response = await base44.functions.invoke("reviewRfp", {
        rfp_id: rfp.id,
        action,
        note,
        submitted_at: rfp.submitted_at,
      });
      return response?.data || response;
    },
    onSuccess: (result, action) => {
      toast.success(action === "approve"
        ? `RFP is live. ${result?.invited || 0} invited vendor${result?.invited === 1 ? "" : "s"} emailed.`
        : "RFP returned to the poster");
    },
    onError: (error) => toast.error(error?.response?.data?.error || error.message),
    onSettled: () => qc.invalidateQueries({ queryKey: RFP_REVIEW_KEY }),
  });

  const approve = () => {
    if (confirm("Approve this RFP? It goes live and vendors are emailed right away.")) decide.mutate("approve");
  };

  const invited = rfp.invited_vendor_ids || [];
  const targets = [...(rfp.target_org_types || []).map((t) => t.replace(/_/g, " ")), ...(rfp.target_services || [])];
  const noteId = `rfp-note-${rfp.id}`;

  return (
    <article className="border border-amber-200 bg-amber-50/30 rounded-2xl p-5">
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <Badge className="bg-amber-100 text-amber-800">In review</Badge>
        {rfp.submitted_at && <span className="text-xs text-black/60">Submitted {new Date(rfp.submitted_at).toLocaleString()}</span>}
      </div>
      <h3 className="font-semibold text-lg mb-3">{rfp.title}</h3>
      <dl className="space-y-3">
        <Detail label="Organization">{rfp.organization_name}</Detail>
        <Detail label="Contact">{[rfp.contact_name, rfp.contact_email].filter(Boolean).join(" · ")}</Detail>
        <Detail label="Description">{rfp.description}</Detail>
        <Detail label="Requirements">{rfp.requirements}</Detail>
        <Detail label="Questions for vendors">{(rfp.questions || []).map((q) => q.question).filter(Boolean).join("\n")}</Detail>
        <Detail label="Budget">{rfp.budget_range}</Detail>
        <Detail label="Timeline">{rfp.timeline}</Detail>
        <Detail label="Proposal deadline">{rfp.deadline && new Date(rfp.deadline).toLocaleDateString()}</Detail>
        <Detail label={`Vendors to email by name (${invited.length})`}>
          {invited.length > 0 && invited.map((id) => vendorNames[id] || "Unknown organization").join(", ")}
        </Detail>
        <Detail label="Also emails up to 50 organizations matching">{targets.join(", ")}</Detail>
      </dl>

      {returning && (
        <div className="mt-4">
          <label htmlFor={noteId} className="text-sm font-medium">What should the poster change?</label>
          <Textarea id={noteId} className="mt-1 bg-white" rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
      )}
      <div className="flex flex-wrap gap-2 mt-4">
        {returning ? (
          <>
            <Button size="sm" onClick={() => decide.mutate("return")} disabled={decide.isPending || !note.trim()}>Send back to poster</Button>
            <Button size="sm" variant="ghost" onClick={() => setReturning(false)} disabled={decide.isPending}>Cancel</Button>
          </>
        ) : (
          <>
            <Button size="sm" onClick={approve} disabled={decide.isPending} className="bg-green-700 hover:bg-green-800 text-white">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> {decide.isPending ? "Saving…" : "Approve & send"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setReturning(true)} disabled={decide.isPending}>
              <Undo2 className="w-3.5 h-3.5 mr-1" /> Request changes
            </Button>
          </>
        )}
      </div>
    </article>
  );
}

// Admin-only: RFPs waiting for GAIN's decision. Nothing here is live, and no vendor
// has been contacted, until it is approved.
export default function RfpReviewQueue({ query }) {
  const rfps = query.data || [];
  const vendorIds = [...new Set(rfps.flatMap((r) => r.invited_vendor_ids || []))];
  const { data: vendorNames = {} } = useQuery({
    queryKey: ["mod-rfp-vendors", vendorIds.join(",")],
    queryFn: async () => {
      const orgs = await base44.entities.Organization.filter({ id: { $in: vendorIds } }, null, 250);
      return Object.fromEntries(orgs.map((o) => [o.id, o.org_name]));
    },
    enabled: vendorIds.length > 0,
  });

  if (query.isLoading) return <div className="text-black/60 py-10">Loading…</div>;
  if (query.isError) return <div className="text-red-700 py-10">Could not load RFPs. Refresh to try again.</div>;
  if (!rfps.length) return <div className="text-center py-20 text-black/60">No RFPs awaiting review.</div>;
  return <div className="space-y-4">{rfps.map((rfp) => <RfpReviewCard key={rfp.id} rfp={rfp} vendorNames={vendorNames} />)}</div>;
}
