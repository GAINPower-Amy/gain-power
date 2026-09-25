import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, ShieldAlert, Lock, ExternalLink, CheckCircle2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const CHECKLIST = [
  {
    id: "trust_boundary",
    label: "Trust-boundary enforcement",
    detail: "No backend function uses attacker-controllable request data in a privileged operation (email, record writes, external APIs) without re-reading the canonical record by id. Recipients and payloads come from stored records, never caller input. Privileged actions are auth-checked.",
  },
  {
    id: "injection_xss",
    label: "Injection / XSS sanitization",
    detail: "No user-authored or external HTML reaches dangerouslySetInnerHTML, innerHTML, markdown renderers, or email bodies without DOMPurify sanitization. No unsanitized input in SQL, shell, URL schemes, or HTML.",
  },
  {
    id: "rls_authz",
    label: "Row-level security / authorization",
    detail: "Every entity storing user data has an RLS policy. No entity ships with open read or open write unless it is an explicit, documented product decision. Writes are scoped to owner, org membership, or admin role.",
  },
  {
    id: "secrets",
    label: "Secrets management",
    detail: "No API keys, tokens, or passwords hardcoded in source. All secrets are registered in the platform secret store and referenced by env var name only. No unregistered secret is read.",
  },
  {
    id: "input_validation",
    label: "Dependency & input validation",
    detail: "All external input is length-limited and type-validated before storage or processing. Public form endpoints have rate limiting and honeypot/bot checks.",
  },
  {
    id: "verification",
    label: "Verification before publish",
    detail: "Ran the app's security scan in the Security page. Zero unresolved critical or high findings. Where automated verification is available, exercised each changed flow end-to-end and asserted the security control holds.",
  },
];

export default function SecurityPublishGate() {
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();
  const [checks, setChecks] = useState({});
  const [scanRun, setScanRun] = useState(false);
  const [findingsResolved, setFindingsResolved] = useState(false);
  const [changeSummary, setChangeSummary] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      const me = await base44.auth.me();
      if (me.role !== "admin") return;
      setUser(me);
    })();
  }, []);

  const { data: signoffs = [] } = useQuery({
    queryKey: ["security-gate-latest"],
    queryFn: () => base44.entities.SecurityGateSignoff.list("-signed_off_at", 5),
    enabled: !!user,
  });

  const latest = signoffs[0];
  const allChecked = CHECKLIST.every((c) => checks[c.id]) && scanRun && findingsResolved && changeSummary.trim().length >= 10;

  const toggle = (id) => setChecks((p) => ({ ...p, [id]: !p[id] }));

  const handleSignoff = async () => {
    if (!allChecked) {
      toast.error("Every check must be confirmed before the gate can be cleared.");
      return;
    }
    setSubmitting(true);
    try {
      await base44.entities.SecurityGateSignoff.create({
        signed_off_by_email: user.email,
        signed_off_by_name: user.full_name || user.email,
        change_summary: changeSummary.trim(),
        checks: CHECKLIST.filter((c) => checks[c.id]).map((c) => c.id),
        scan_run: scanRun,
        scan_findings_resolved: findingsResolved,
        all_checks_passed: true,
        signed_off_at: new Date().toISOString(),
      });
      queryClient.invalidateQueries({ queryKey: ["security-gate-latest"] });
      toast.success("Security gate cleared. You may publish.");
      setChecks({});
      setScanRun(false);
      setFindingsResolved(false);
      setChangeSummary("");
    } catch (e) {
      toast.error("Could not record signoff: " + (e?.message || "unknown error"));
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-2">
        <Lock className="w-6 h-6" />
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Pre-Publish Security Gate</h1>
      </div>
      <p className="text-sm text-black/50 mb-8">
        This gate must be cleared before every publish. Run the platform security scan in the Security page, resolve any critical or high findings, then confirm each check below. The gate goes stale after 24 hours — re-clear it before the next ship.
      </p>

      {/* Status card */}
      {latest?.all_checks_passed && latest.signed_off_at && Date.now() - new Date(latest.signed_off_at).getTime() < 24 * 60 * 60 * 1000 ? (
        <div className="rounded-xl border border-green-200 bg-green-50 p-5 mb-8 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
          <div>
            <p className="font-bold text-green-800">Gate cleared</p>
            <p className="text-sm text-green-700">
              Last signoff {new Date(latest.signed_off_at).toLocaleString()} by {latest.signed_off_by_name || latest.signed_off_by_email}. Re-clear before your next publish or after 24 hours.
            </p>
            {latest.change_summary && <p className="text-xs text-green-700/80 mt-1">Covered: {latest.change_summary}</p>}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border-2 border-red-300 bg-red-50 p-5 mb-8 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
          <div>
            <p className="font-bold text-red-800">Gate not cleared — do not publish</p>
            <p className="text-sm text-red-700">
              Complete every check below before shipping. Open the Security page in the builder dashboard to run the scan.
            </p>
          </div>
        </div>
      )}

      {/* Checklist */}
      <div className="space-y-3 mb-8">
        {CHECKLIST.map((c) => {
          const on = !!checks[c.id];
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => toggle(c.id)}
              className={`w-full text-left rounded-xl border p-4 transition-colors ${on ? "border-green-300 bg-green-50/50" : "border-black/10 bg-white hover:bg-black/[0.02]"}`}
            >
              <div className="flex items-start gap-3">
                <div className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${on ? "bg-green-600 border-green-600" : "border-black/25"}`}>
                  {on && <CheckCircle2 className="w-4 h-4 text-white" />}
                </div>
                <div>
                  <p className="font-semibold text-sm">{c.label}</p>
                  <p className="text-xs text-black/50 mt-1 leading-relaxed">{c.detail}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Scan attestation */}
      <div className="space-y-3 mb-6">
        <button
          type="button"
          onClick={() => setScanRun((v) => !v)}
          className="w-full text-left rounded-xl border border-black/10 p-4 hover:bg-black/[0.02] transition-colors"
        >
          <div className="flex items-start gap-3">
            <div className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${scanRun ? "bg-green-600 border-green-600" : "border-black/25"}`}>
              {scanRun && <CheckCircle2 className="w-4 h-4 text-white" />}
            </div>
            <div>
              <p className="font-semibold text-sm">I ran the security scan in the Security page</p>
              <p className="text-xs text-black/50 mt-1">Open the Security page in the builder dashboard and run the scan.</p>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setFindingsResolved((v) => !v)}
          className="w-full text-left rounded-xl border border-black/10 p-4 hover:bg-black/[0.02] transition-colors"
        >
          <div className="flex items-start gap-3">
            <div className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${findingsResolved ? "bg-green-600 border-green-600" : "border-black/25"}`}>
              {findingsResolved && <CheckCircle2 className="w-4 h-4 text-white" />}
            </div>
            <div>
              <p className="font-semibold text-sm">All critical and high scan findings are resolved</p>
              <p className="text-xs text-black/50 mt-1">No outstanding critical or high findings remain.</p>
            </div>
          </div>
        </button>
      </div>

      {/* Change summary */}
      <div className="mb-8">
        <Label htmlFor="changeSummary">What is being published? (min 10 characters)</Label>
        <Textarea
          id="changeSummary"
          value={changeSummary}
          onChange={(e) => setChangeSummary(e.target.value)}
          placeholder="e.g. Ship ad auto-approval flow for verified orgs + revenue dashboard tweaks"
          className="mt-2"
          rows={3}
        />
      </div>

      <Button
        onClick={handleSignoff}
        disabled={!allChecked || submitting}
        className={`w-full rounded-full font-bold ${allChecked ? "bg-green-600 text-white hover:bg-green-700" : "bg-black/10 text-black/40"}`}
      >
        {allChecked ? <><ShieldCheck className="w-4 h-4 mr-2" /> Clear gate & mark ready to publish</> : "Complete all checks to enable publish"}
      </Button>

      {!allChecked && (
        <p className="text-xs text-black/40 text-center mt-3 flex items-center justify-center gap-1">
          <AlertTriangle className="w-3 h-3" /> The publish button in the builder dashboard is not blocked by code — this checklist exists so you cannot forget.
        </p>
      )}

      {/* History */}
      {signoffs.length > 0 && (
        <div className="mt-12">
          <h2 className="text-sm font-bold uppercase tracking-wider text-black/40 mb-3">Recent signoffs</h2>
          <div className="space-y-2">
            {signoffs.map((s) => (
              <div key={s.id} className="border border-black/8 rounded-lg p-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-medium">{s.signed_off_by_name || s.signed_off_by_email}</span>
                  <span className="text-xs text-black/40">{s.signed_off_at ? new Date(s.signed_off_at).toLocaleString() : ""}</span>
                </div>
                <p className="text-xs text-black/50 mt-1">{s.change_summary}</p>
                <div className="flex gap-2 mt-2 flex-wrap">
                  {s.scan_run && <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded-full">Scan run</span>}
                  {s.scan_findings_resolved && <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded-full">Findings resolved</span>}
                  <span className="text-[10px] bg-black/5 text-black/50 px-2 py-0.5 rounded-full">{s.checks?.length || 0}/6 checks</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}