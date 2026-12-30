import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { BadgeCheck } from "lucide-react";

// Admin queue for Verified Professional requests. Decisions go through the
// reviewProfileVerification function, which re-checks admin on the server.
export default function AdminVerifications() {
  const qc = useQueryClient();
  const [view, setView] = useState("requested");
  const [notes, setNotes] = useState({});
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["admin-verifications", view],
    queryFn: () => view === "verified"
      ? base44.entities.MemberProfile.filter({ is_verified: true }, "-verified_at", 200)
      : base44.entities.MemberProfile.filter({ verification_status: "requested" }, "verification_requested_at", 200),
  });

  const decide = async (p, decision) => {
    try {
      await base44.functions.invoke("reviewProfileVerification", { profile_id: p.id, decision, note: notes[p.id] || "" });
      toast.success(decision === "approve" ? "Verified" : decision === "reject" ? "Rejected" : "Badge removed");
      qc.invalidateQueries({ queryKey: ["admin-verifications"] });
    } catch (e) {
      toast.error(e?.response?.data?.error || "Couldn't save");
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold flex items-center gap-2"><BadgeCheck className="w-6 h-6 text-[#144fd9]" aria-hidden="true" />Verified Professional requests</h1>
      <p className="text-sm text-slate-600 mt-1">Approve only after confirming the person's identity and current role. The badge is public.</p>
      <div className="mt-4 flex gap-2" role="tablist">
        {[["requested", "Waiting"], ["verified", "Verified"]].map(([v, l]) => (
          <Button key={v} role="tab" aria-selected={view === v} variant={view === v ? "default" : "outline"} size="sm" onClick={() => setView(v)}>{l}</Button>
        ))}
      </div>
      {isLoading && <p className="mt-6 text-slate-500" role="status">Loading…</p>}
      {!isLoading && rows.length === 0 && <p className="mt-6 text-slate-500">Nothing here.</p>}
      <ul className="mt-6 space-y-4">
        {rows.map((p) => (
          <li key={p.id} className="rounded-xl border bg-white p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <a href={`/profile/${p.slug || p.id}`} target="_blank" rel="noreferrer" className="font-semibold hover:underline">{p.full_name}</a>
              <span className="text-xs text-slate-500">{p.user_email}</span>
            </div>
            <p className="text-sm text-slate-600">{[p.current_title, p.current_employer].filter(Boolean).join(" at ") || "No role listed"}</p>
            {view === "requested" && (
              <>
                <p className="mt-2 text-sm whitespace-pre-wrap rounded bg-slate-50 p-2"><span className="font-semibold">Evidence: </span>{p.verification_evidence}</p>
                <label className="block mt-2 text-xs font-medium" htmlFor={`note-${p.id}`}>Note to member (shown if rejected)</label>
                <Textarea id={`note-${p.id}`} value={notes[p.id] || ""} onChange={(e) => setNotes({ ...notes, [p.id]: e.target.value })} maxLength={1000} />
                <div className="mt-2 flex gap-2">
                  <Button size="sm" onClick={() => decide(p, "approve")}>Approve</Button>
                  <Button size="sm" variant="outline" onClick={() => decide(p, "reject")}>Reject</Button>
                </div>
              </>
            )}
            {view === "verified" && (
              <Button className="mt-2" size="sm" variant="outline" onClick={() => decide(p, "revoke")}>Remove badge</Button>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
