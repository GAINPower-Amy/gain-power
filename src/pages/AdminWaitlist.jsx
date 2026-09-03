import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Check, X, RefreshCw, Mail } from "lucide-react";
import { toast } from "sonner";

export default function AdminWaitlist() {
  const [signups, setSignups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const loadSignups = useCallback(async (showToast = false) => {
    setLoading(true);
    try {
      const apps = await base44.entities.AccessApplication.filter({ status: "pending" }, "-created_date", 200);
      setSignups(apps);
      if (showToast) toast.success("Waitlist refreshed.");
    } catch (e) {
      toast.error("Could not load waitlist signups.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadSignups(); }, [loadSignups]);

  const process = async (applicationId, action) => {
    setProcessingId(applicationId);
    try {
      await base44.functions.invoke("processAccessApplication", { applicationId, action });
      if (action === "approve") {
        toast.success("Approved — member profile created and approval email sent.");
      } else {
        toast.success("Application declined.");
      }
      setSignups((s) => s.filter((a) => a.id !== applicationId));
    } catch (e) {
      toast.error(e?.response?.data?.error || "Something went wrong. Please try again.");
    } finally {
      setProcessingId(null);
    }
  };

  const fmtDate = (d) => (d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—");

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-black">Waitlist Signups</h1>
          <p className="text-sm text-black/50 mt-1">
            {loading ? "Loading…" : `${signups.length} pending signup${signups.length === 1 ? "" : "s"} awaiting review`}
          </p>
        </div>
        <Button variant="outline" onClick={() => loadSignups(true)} className="gap-2" disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-8 h-8 border-4 border-black/10 border-t-black rounded-full animate-spin" />
        </div>
      ) : signups.length === 0 ? (
        <div className="text-center py-20 border border-black/10 rounded-2xl bg-black/[0.02]">
          <p className="text-lg font-semibold text-black/70">No pending signups</p>
          <p className="text-sm text-black/40 mt-1">Everyone on the waitlist has been reviewed.</p>
        </div>
      ) : (
        <div className="border border-black/10 rounded-2xl overflow-hidden bg-white">
          <table className="w-full">
            <thead>
              <tr className="bg-black/[0.03] border-b border-black/10">
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-black/40">Name</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-black/40 hidden sm:table-cell">Email</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-black/40 hidden md:table-cell">Organization</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-black/40 hidden lg:table-cell">Location</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-black/40 hidden lg:table-cell">Signed Up</th>
                <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider text-black/40">Actions</th>
              </tr>
            </thead>
            <tbody>
              {signups.map((a) => (
                <tr key={a.id} className="border-b border-black/5 last:border-0 hover:bg-black/[0.015]">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-sm text-black">{a.full_name}</p>
                    <p className="text-xs text-black/40 sm:hidden">{a.email}</p>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="inline-flex items-center gap-1.5 text-sm text-black/70">
                      <Mail className="w-3.5 h-3.5 text-black/30" /> {a.email}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-sm text-black/70">{a.organization || "—"}</td>
                  <td className="px-4 py-3 hidden lg:table-cell text-sm text-black/70">{a.state || "—"}</td>
                  <td className="px-4 py-3 hidden lg:table-cell text-sm text-black/50">{fmtDate(a.created_date)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        onClick={() => process(a.id, "approve")}
                        disabled={processingId === a.id}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <Check className="w-3.5 h-3.5" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => process(a.id, "deny")}
                        disabled={processingId === a.id}
                        className="text-red-600 border-red-200 hover:bg-red-50"
                      >
                        <X className="w-3.5 h-3.5" /> Decline
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}