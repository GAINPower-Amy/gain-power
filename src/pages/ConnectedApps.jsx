import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ShieldCheck, Link2, LockKeyhole, History, Loader2, AlertTriangle } from "lucide-react";

const SCOPE_LABELS = {
  basic_identity: "Name and verified account",
  professional_profile: "Professional profile",
  skills: "Skills and experience",
  resume: "Résumé",
  career_interests: "Career interests",
  learning_credentials: "Learning credentials",
  event_participation: "Event participation",
  partisan_participation: "Partisan participation acknowledgment",
};

export default function ConnectedApps() {
  const [identity, setIdentity] = useState(null);
  const [apps, setApps] = useState([]);
  const [consents, setConsents] = useState([]);
  const [audit, setAudit] = useState([]);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState("");
  const [reviewing, setReviewing] = useState("");
  const [selectedScopes, setSelectedScopes] = useState([]);
  const [partisanAcknowledged, setPartisanAcknowledged] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    try {
      const result = await base44.functions.invoke("ensureGAINIdentity", {});
      setIdentity(result.data?.identity || result.identity);
      const [approvedApps, grants, events] = await Promise.all([
        base44.entities.GAINConnectedApp.filter({ status: { $in: ["pilot", "active"] } }),
        base44.entities.GAINConsentGrant.list("-created_date", 100),
        base44.entities.GAINAuditEvent.list("-occurred_at", 25),
      ]);
      setApps(approvedApps);
      setConsents(grants);
      setAudit(events);
    } catch (e) {
      setError(e?.message || "Could not load GAIN ID settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const consentByApp = useMemo(
    () => Object.fromEntries(consents.map((grant) => [grant.app_key, grant])),
    [consents]
  );

  const beginReview = (app) => {
    const existing = consentByApp[app.app_key];
    setSelectedScopes((existing?.status === "granted" ? existing.scopes : [])?.filter((scope) => scope !== "partisan_participation") || []);
    setPartisanAcknowledged(existing?.scopes?.includes("partisan_participation") || false);
    setReviewing(app.app_key);
  };

  const toggleScope = (scope, checked) => {
    setSelectedScopes((current) => checked ? [...new Set([...current, scope])] : current.filter((item) => item !== scope));
  };

  const updateConsent = async (app, action) => {
    setWorking(app.app_key);
    setError("");
    try {
      const scopes = action === "grant"
        ? [...selectedScopes, ...(app.partisan_consent_required && partisanAcknowledged ? ["partisan_participation"] : [])]
        : [];
      await base44.functions.invoke("manageGAINConsent", { app_key: app.app_key, scopes, action });
      setReviewing("");
      setSelectedScopes([]);
      setPartisanAcknowledged(false);
      await load();
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "Could not update this connection.");
    } finally {
      setWorking("");
    }
  };

  if (loading) {
    return <div className="min-h-[60vh] grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-[#144fd9]" /></div>;
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <section className="rounded-3xl bg-slate-950 text-white p-7 sm:p-10 overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-br from-[#144fd9]/35 via-transparent to-[#12ccf7]/20" />
        <div className="relative">
          <div className="flex items-center gap-2 text-[#bffa30] text-xs font-bold uppercase tracking-[0.18em]">
            <ShieldCheck className="w-4 h-4" /> GAIN ID
          </div>
          <h1 className="text-3xl sm:text-4xl font-black mt-3">Your identity. Your permissions.</h1>
          <p className="text-white/70 mt-3 max-w-2xl">Control which approved GAINiverse apps can access selected parts of your professional identity.</p>
          {identity && <p className="mt-6 text-xs text-white/55 font-mono">GAIN ID: {identity.gain_id}</p>}
        </div>
      </section>

      {error && <div className="mt-6 rounded-xl border border-red-200 bg-red-50 text-red-800 p-4 text-sm">{error}</div>}

      <section className="mt-8">
        <div className="flex items-center gap-2 mb-4"><Link2 className="w-5 h-5" /><h2 className="text-xl font-bold">Connected apps</h2></div>
        {apps.length === 0 ? (
          <div className="rounded-2xl border bg-white p-8 text-center">
            <LockKeyhole className="w-8 h-8 mx-auto text-black/30" />
            <h3 className="font-bold mt-3">No apps are approved yet</h3>
            <p className="text-sm text-black/55 mt-1">GAIN ID is installed, but cross-app sharing remains off until each app completes security and privacy review.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {apps.map((app) => {
              const grant = consentByApp[app.app_key];
              const connected = grant?.status === "granted";
              return (
                <article key={app.app_key} className="rounded-2xl border bg-white p-5">
                  <div className="flex justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-lg">{app.app_name}</h3>
                      <p className="text-xs uppercase tracking-wider text-black/45 mt-1">{app.category?.replaceAll("_", " ")}</p>
                    </div>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full h-fit ${connected ? "bg-green-100 text-green-800" : "bg-black/5 text-black/55"}`}>{connected ? "Connected" : "Not connected"}</span>
                  </div>
                  <p className="text-sm text-black/60 mt-4">{app.description}</p>
                  {app.partisan_consent_required && (
                    <div className="flex gap-2 mt-4 p-3 rounded-lg bg-amber-50 text-amber-900 text-xs">
                      <AlertTriangle className="w-4 h-4 shrink-0" /> This is a Democratic partisan application. Connecting it uses separate, explicit consent so you control what information is shared.
                    </div>
                  )}
                  <ul className="mt-4 space-y-1.5 text-sm text-black/65">
                    {(app.allowed_scopes || []).filter((scope) => scope !== "partisan_participation").map((scope) => <li key={scope}>• {SCOPE_LABELS[scope] || scope}</li>)}
                  </ul>

                  {reviewing === app.app_key && !connected && (
                    <div className="mt-5 rounded-xl border border-[#144fd9]/20 bg-[#144fd9]/5 p-4">
                      <h4 className="font-bold text-sm">Choose what to share</h4>
                      <p className="text-xs text-black/55 mt-1">Nothing is shared until you confirm. You can disconnect later.</p>
                      <div className="mt-4 space-y-3">
                        {(app.allowed_scopes || []).filter((scope) => scope !== "partisan_participation").map((scope) => (
                          <label key={scope} className="flex items-start gap-3 text-sm cursor-pointer">
                            <Checkbox
                              checked={selectedScopes.includes(scope)}
                              onCheckedChange={(checked) => toggleScope(scope, checked === true)}
                              aria-label={SCOPE_LABELS[scope] || scope}
                            />
                            <span>{SCOPE_LABELS[scope] || scope}</span>
                          </label>
                        ))}
                      </div>
                      {app.partisan_consent_required && (
                        <label className="flex items-start gap-3 mt-4 p-3 rounded-lg bg-amber-50 text-amber-950 text-xs cursor-pointer">
                          <Checkbox
                            checked={partisanAcknowledged}
                            onCheckedChange={(checked) => setPartisanAcknowledged(checked === true)}
                            aria-label="Acknowledge partisan application"
                          />
                          <span>I understand Democrats.app is a Democratic partisan engagement platform and explicitly consent to connecting my GAIN ID.</span>
                        </label>
                      )}
                      <div className="flex gap-2 mt-4">
                        <Button variant="outline" className="flex-1" onClick={() => setReviewing("")}>Cancel</Button>
                        <Button
                          className="flex-1"
                          disabled={working === app.app_key || selectedScopes.length === 0 || (app.partisan_consent_required && !partisanAcknowledged)}
                          onClick={() => updateConsent(app, "grant")}
                        >
                          {working === app.app_key ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                          Confirm connection
                        </Button>
                      </div>
                    </div>
                  )}

                  {connected ? (
                    <Button className="w-full mt-5" variant="outline" disabled={working === app.app_key} onClick={() => updateConsent(app, "revoke")}>
                      {working === app.app_key ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                      Disconnect app
                    </Button>
                  ) : reviewing !== app.app_key ? (
                    <Button className="w-full mt-5" disabled={working === app.app_key} onClick={() => beginReview(app)}>
                      Review permissions
                    </Button>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-10">
        <div className="flex items-center gap-2 mb-4"><History className="w-5 h-5" /><h2 className="text-xl font-bold">Recent identity activity</h2></div>
        <div className="rounded-2xl border bg-white divide-y">
          {audit.length ? audit.map((event) => (
            <div key={event.id} className="p-4 flex justify-between gap-4 text-sm">
              <span className="font-medium">{event.event_type?.replaceAll("_", " ")}</span>
              <time className="text-black/45">{new Date(event.occurred_at).toLocaleString()}</time>
            </div>
          )) : <p className="p-5 text-sm text-black/50">No identity activity yet.</p>}
        </div>
      </section>
    </main>
  );
}
