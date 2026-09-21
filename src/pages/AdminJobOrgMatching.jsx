import React, { useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Building2, CheckCircle2, Search, Users, AlertTriangle, Link2 } from "lucide-react";
import { toast } from "sonner";

const normalize = (v = "") =>
  String(v)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");

const tokenScore = (a, b) => {
  const aa = new Set(normalize(a).split(" ").filter(Boolean));
  const bb = new Set(normalize(b).split(" ").filter(Boolean));
  if (!aa.size || !bb.size) return 0;
  let overlap = 0;
  for (const x of aa) if (bb.has(x)) overlap++;
  return overlap / Math.max(aa.size, bb.size);
};

export default function AdminJobOrgMatching() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState("");
  const [selectedOrgByEmployer, setSelectedOrgByEmployer] = useState({});
  const [newOrgByEmployer, setNewOrgByEmployer] = useState({});
  const [selectedJobsByEmployer, setSelectedJobsByEmployer] = useState({});

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["job-org-match-user"],
    queryFn: () => base44.auth.me()
  });

  const { data: jobs = [], isLoading: jobsLoading } = useQuery({
    queryKey: ["job-org-match-jobs"],
    queryFn: () => base44.entities.Job.filter({ source: "career_center" }, "-created_date", 1000),
    enabled: user?.role === "admin"
  });

  const { data: orgs = [] } = useQuery({
    queryKey: ["job-org-match-orgs"],
    queryFn: () => base44.entities.Organization.list("org_name", 1000),
    enabled: user?.role === "admin"
  });

  const { data: accounts = [] } = useQuery({
    queryKey: ["job-org-match-accounts"],
    queryFn: () => base44.entities.CareerCenterEmployerAccount.list("-reviewed_at", 1000),
    enabled: user?.role === "admin"
  });

  const accountByNorm = useMemo(() => {
    const m = new Map();
    for (const a of accounts) m.set(a.account_name_normalized, a);
    return m;
  }, [accounts]);

  const groups = useMemo(() => {
    const m = new Map();
    for (const job of jobs) {
      if (job.org_id) continue;
      const name = (job.org_name || "").trim() || "(blank employer)";
      if (!m.has(name)) m.set(name, []);
      m.get(name).push(job);
    }
    return [...m.entries()]
      .map(([employer, items]) => {
        const norm = normalize(employer);
        const account = accountByNorm.get(norm);
        const probable = orgs
          .map((org) => ({ org, score: tokenScore(employer, org.org_name) }))
          .filter((x) => x.score >= 0.75 && normalize(x.org.org_name) !== norm)
          .sort((a, b) => b.score - a.score);
        return {
          employer,
          jobs: items,
          account,
          probable: probable.length === 1 || (probable[0] && probable[0].score > (probable[1]?.score || 0) + 0.15) ? probable[0] : null
        };
      })
      .sort((a, b) => b.jobs.length - a.jobs.length || a.employer.localeCompare(b.employer));
  }, [jobs, orgs, accountByNorm]);

  const filtered = groups.filter((g) =>
    !search || g.employer.toLowerCase().includes(search.toLowerCase()) ||
    g.jobs.some((j) => j.title?.toLowerCase().includes(search.toLowerCase()))
  );

  const run = async (key, payload, successText) => {
    setBusy(key);
    try {
      const res = await base44.functions.invoke("reviewJobOrganizationMatch", payload);
      toast.success(successText(res?.data || {}));
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["job-org-match-jobs"] }),
        qc.invalidateQueries({ queryKey: ["job-org-match-orgs"] }),
        qc.invalidateQueries({ queryKey: ["job-org-match-accounts"] })
      ]);
    } catch (e) {
      toast.error(e?.response?.data?.error || e?.message || "Action failed");
    } finally {
      setBusy("");
    }
  };

  if (userLoading) return <div className="p-10 text-center text-black/40">Loading…</div>;
  if (!user || user.role !== "admin") return <Navigate to="/" />;

  const unresolvedJobs = groups.reduce((sum, g) => sum + g.jobs.length, 0);
  const recruiterGroups = groups.filter((g) => g.account?.account_type === "recruiter").length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Link2 className="w-6 h-6 text-[#144fd9]" />
            <h1 className="text-2xl md:text-3xl font-bold">Job ↔ Organization Matching</h1>
          </div>
          <p className="text-sm text-black/55 max-w-3xl">
            Resolve Career Center employer names to canonical GAIN Power Organization pages. Direct employers should have an Organization page. Recruiter and confidential posting accounts are handled as exceptions so their client jobs are not falsely attributed.
          </p>
        </div>
        <div className="flex gap-3 text-sm">
          <Link to="/AdminJobs" className="text-[#144fd9] hover:underline">Manage Jobs</Link>
          <Link to="/AdminOrgs" className="text-[#144fd9] hover:underline">Organization CRM</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="border rounded-xl p-4 bg-white">
          <p className="text-xs uppercase text-black/40 font-semibold">Unlinked jobs</p>
          <p className="text-2xl font-bold">{unresolvedJobs}</p>
        </div>
        <div className="border rounded-xl p-4 bg-white">
          <p className="text-xs uppercase text-black/40 font-semibold">Employer accounts</p>
          <p className="text-2xl font-bold">{groups.length}</p>
        </div>
        <div className="border rounded-xl p-4 bg-white">
          <p className="text-xs uppercase text-black/40 font-semibold">Marked recruiters</p>
          <p className="text-2xl font-bold">{recruiterGroups}</p>
        </div>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/35" />
        <Input className="pl-9" placeholder="Search employer or job title…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {jobsLoading ? (
        <div className="py-16 text-center text-black/40">Loading Career Center jobs…</div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center border rounded-2xl bg-white">
          <CheckCircle2 className="w-10 h-10 mx-auto text-green-600 mb-3" />
          <p className="font-semibold">No unresolved matches in this view.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((g) => {
            const key = normalize(g.employer);
            const isRecruiter = g.account?.account_type === "recruiter";
            const isConfidential = g.account?.account_type === "confidential";
            const selectedOrgId = selectedOrgByEmployer[key] || "";
            const selectedJobs = new Set(selectedJobsByEmployer[key] || []);

            return (
              <div key={g.employer} className="border border-black/10 rounded-2xl bg-white p-5">
                <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-bold text-lg">{g.employer}</h2>
                      <Badge variant="outline">{g.jobs.length} job{g.jobs.length === 1 ? "" : "s"}</Badge>
                      {isRecruiter && <Badge className="bg-purple-100 text-purple-700">Recruiter / intermediary</Badge>}
                      {isConfidential && <Badge className="bg-slate-100 text-slate-700">Confidential</Badge>}
                    </div>
                    <div className="mt-2 space-y-1">
                      {g.jobs.slice(0, isRecruiter ? 25 : 5).map((j) => (
                        <label key={j.id} className="text-xs text-black/60 flex items-center gap-2">
                          {isRecruiter && (
                            <input
                              type="checkbox"
                              checked={selectedJobs.has(j.id)}
                              onChange={(e) => {
                                const next = new Set(selectedJobs);
                                if (e.target.checked) next.add(j.id); else next.delete(j.id);
                                setSelectedJobsByEmployer((prev) => ({ ...prev, [key]: [...next] }));
                              }}
                            />
                          )}
                          <span>{j.title}</span>
                          <span className="text-black/30">· {j.status}</span>
                        </label>
                      ))}
                      {!isRecruiter && g.jobs.length > 5 && <p className="text-xs text-black/35">+ {g.jobs.length - 5} more jobs</p>}
                    </div>

                    {!isRecruiter && !isConfidential && g.probable && (
                      <div className="mt-3 text-xs bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        Possible existing organization: <strong>{g.probable.org.org_name}</strong>. Review before linking.
                        <Button
                          size="sm"
                          variant="outline"
                          className="ml-auto h-7"
                          disabled={busy === key}
                          onClick={() => run(key, {
                            action: "link_existing",
                            employer_name: g.employer,
                            org_id: g.probable.org.id
                          }, (d) => "Linked " + (d.linked || 0) + " jobs to " + (d.organization?.org_name || "organization"))}
                        >
                          Accept
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="xl:w-[430px] shrink-0 space-y-3">
                    {!isRecruiter && !isConfidential && (
                      <>
                        <Button
                          className="w-full"
                          disabled={busy === key}
                          onClick={() => run(key, {
                            action: "create_employer",
                            employer_name: g.employer,
                            org_name: g.employer
                          }, (d) => d.created_organization
                            ? "Created " + d.organization?.org_name + " and linked " + (d.linked || 0) + " jobs"
                            : "Linked " + (d.linked || 0) + " jobs to existing " + d.organization?.org_name)}
                        >
                          <Building2 className="w-4 h-4 mr-2" />
                          Create Employer Page & Link All
                        </Button>

                        <div className="flex gap-2">
                          <select
                            className="border rounded-md px-2 py-2 text-xs flex-1 min-w-0"
                            value={selectedOrgId}
                            onChange={(e) => setSelectedOrgByEmployer((prev) => ({ ...prev, [key]: e.target.value }))}
                          >
                            <option value="">Link to existing organization…</option>
                            {orgs.map((o) => <option key={o.id} value={o.id}>{o.org_name}</option>)}
                          </select>
                          <Button
                            variant="outline"
                            disabled={!selectedOrgId || busy === key}
                            onClick={() => run(key, {
                              action: "link_existing",
                              employer_name: g.employer,
                              org_id: selectedOrgId
                            }, (d) => "Linked " + (d.linked || 0) + " jobs to " + d.organization?.org_name)}
                          >
                            Link
                          </Button>
                        </div>
                      </>
                    )}

                    {isRecruiter && (
                      <>
                        <p className="text-xs text-black/50">
                          Select only jobs belonging to the same client employer, then choose or create that client Organization.
                        </p>
                        <div className="flex gap-2">
                          <select
                            className="border rounded-md px-2 py-2 text-xs flex-1 min-w-0"
                            value={selectedOrgId}
                            onChange={(e) => setSelectedOrgByEmployer((prev) => ({ ...prev, [key]: e.target.value }))}
                          >
                            <option value="">Existing client organization…</option>
                            {orgs.map((o) => <option key={o.id} value={o.id}>{o.org_name}</option>)}
                          </select>
                          <Button
                            variant="outline"
                            disabled={!selectedOrgId || selectedJobs.size === 0 || busy === key}
                            onClick={() => run(key, {
                              action: "resolve_recruiter_jobs",
                              employer_name: g.employer,
                              org_id: selectedOrgId,
                              job_ids: [...selectedJobs]
                            }, (d) => "Linked " + (d.linked || 0) + " recruiter-posted jobs to " + d.organization?.org_name)}
                          >
                            Link selected
                          </Button>
                        </div>
                        <div className="flex gap-2">
                          <Input
                            className="text-xs"
                            placeholder="New client organization name"
                            value={newOrgByEmployer[key] || ""}
                            onChange={(e) => setNewOrgByEmployer((prev) => ({ ...prev, [key]: e.target.value }))}
                          />
                          <Button
                            disabled={!newOrgByEmployer[key]?.trim() || selectedJobs.size === 0 || busy === key}
                            onClick={() => run(key, {
                              action: "resolve_recruiter_jobs",
                              employer_name: g.employer,
                              org_name: newOrgByEmployer[key].trim(),
                              job_ids: [...selectedJobs]
                            }, (d) => "Created " + d.organization?.org_name + " and linked " + (d.linked || 0) + " jobs")}
                          >
                            Create & link
                          </Button>
                        </div>
                      </>
                    )}

                    {!isRecruiter && !isConfidential && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 text-purple-700"
                          disabled={busy === key}
                          onClick={() => run(key, {
                            action: "mark_recruiter",
                            employer_name: g.employer
                          }, () => "Marked as recruiter/intermediary")}
                        >
                          <Users className="w-4 h-4 mr-1" /> Recruiter
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          disabled={busy === key}
                          onClick={() => run(key, {
                            action: "mark_confidential",
                            employer_name: g.employer
                          }, () => "Marked as confidential posting account")}
                        >
                          Confidential
                        </Button>
                      </div>
                    )}

                    {isConfidential && (
                      <p className="text-xs text-black/50 border rounded-lg p-3 bg-slate-50">
                        Confidential accounts are excluded from automatic Organization creation. Resolve individual jobs only when the underlying employer becomes known.
                      </p>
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
