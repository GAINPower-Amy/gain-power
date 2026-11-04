import React, { useEffect, useState, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { safeUrl } from "@/lib/safeUrl";
import { Link } from "react-router-dom";
import { Building2, Search, Check, Loader2, ExternalLink, Flag, Filter, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { SECTOR_LABELS, ORG_TYPE_LABELS, getOrganizationSector } from "@/lib/organizationTaxonomy";

// Enum option sets mirror the Organization entity schema.
const SUBTYPE_OPTIONS = [
  "corporation", "llc", "sole_proprietor", "partnership",
  "501c3", "501c4", "501c5", "501c6",
  "party_committee", "candidate_committee", "pac", "ballot_measure_committee",
  "public", "private_nonprofit", "private_forprofit",
  "for_profit", "unincorporated", "association", "fiscally_sponsored", "527", "other",
];
const STATUS_OPTIONS = [
  { value: "guessed", label: "Guessed (needs confirmation)" },
  { value: "needs_review", label: "Needs review" },
  { value: "confirmed", label: "Confirmed" },
];
const FLAG_OPTIONS = [
  { value: "none", label: "None (cleared)" },
  { value: "needs_review", label: "Needs review" },
  { value: "placeholder", label: "Placeholder" },
  { value: "research", label: "Research" },
];

const pretty = (v) => (v ? String(v).replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()) : "—");

const PAGE_SIZE = 100;

export default function AdminTaxonomyReview() {
  const [user, setUser] = useState(null);
  const [rows, setRows] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [search, setSearch] = useState("");
  const [hideConfirmed, setHideConfirmed] = useState(true);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    base44.auth.me().then((u) => setUser(u));
  }, []);

  const fetchPage = useCallback(async (c) => {
    const opts = {
      sort: "org_name",
      limit: PAGE_SIZE,
      fields: [
        "org_name", "org_type", "subtype", "subtype_status", "migration_flag",
        "status", "listing_status", "sector", "legal_structure", "org_family_name",
        "website", "logo", "slug", "primary_location",
      ],
    };
    if (c) opts.cursor = c;
    return base44.entities.Organization.filter(
      { migration_flag: { $ne: "none" }, subtype_status: "guessed" },
      opts
    );
  }, []);

  // Initial load
  useEffect(() => {
    if (!user || user.role !== "admin") return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const page = await fetchPage(null);
        if (cancelled) return;
        const items = page.items || [];
        setRows(items);
        setCursor(page.has_more ? page.next_cursor : null);
        setHasMore(!!page.has_more);
      } catch (e) {
        toast.error("Failed to load records");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user, fetchPage]);

  const loadMore = async () => {
    if (!cursor) return;
    setLoadingMore(true);
    try {
      const page = await fetchPage(cursor);
      const items = page.items || [];
      setRows((prev) => [...prev, ...items]);
      setCursor(page.has_more ? page.next_cursor : null);
      setHasMore(!!page.has_more);
    } catch (e) {
      toast.error("Failed to load more");
    } finally {
      setLoadingMore(false);
    }
  };

  const saveField = async (id, field, value) => {
    setSavingId(id);
    try {
      await base44.entities.Organization.update(id, { [field]: value });
      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
      toast.success("Saved");
    } catch (e) {
      toast.error("Update failed");
    } finally {
      setSavingId(null);
    }
  };

  const confirmRow = async (id) => {
    setSavingId(id);
    try {
      await base44.entities.Organization.update(id, { subtype_status: "confirmed", migration_flag: "none" });
      setRows((prev) =>
        prev.map((r) => (r.id === id ? { ...r, subtype_status: "confirmed", migration_flag: "none" } : r))
      );
      toast.success("Confirmed and cleared");
    } catch (e) {
      toast.error("Confirm failed");
    } finally {
      setSavingId(null);
    }
  };

  const isCleared = (r) => r.subtype_status === "confirmed" && r.migration_flag === "none";

  const filtered = rows.filter((r) => {
    if (hideConfirmed && isCleared(r)) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        r.org_name?.toLowerCase().includes(q) ||
        r.org_type?.toLowerCase().includes(q) ||
        r.subtype?.toLowerCase().includes(q) ||
        r.org_family_name?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const clearedCount = rows.filter(isCleared).length;
  const remainingCount = rows.length - clearedCount;

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-6 h-6 animate-spin text-black/40" />
      </div>
    );
  }
  if (user.role !== "admin") {
    return <div className="p-10 text-center text-black/50">Admin access required.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-2">
        <Building2 className="w-6 h-6 text-[#144fd9]" />
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Taxonomy Review</h1>
      </div>
      <p className="text-black/50 text-sm mb-8 max-w-2xl">
        Organizations awaiting classification confirmation. These records were auto-classified with a guessed subtype.
        Confirm the subtype, mark the status, and clear the migration flag to move each record out of the queue.
      </p>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <StatCard label="Loaded" value={rows.length} />
        <StatCard label="Remaining" value={remainingCount} accent="amber" />
        <StatCard label="Confirmed" value={clearedCount} accent="green" />
        <StatCard label="More to load" value={hasMore ? "Yes" : "No"} accent="muted" />
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
          <Input
            placeholder="Filter by name, type, subtype, or family..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button
          variant="outline"
          onClick={() => setHideConfirmed((v) => !v)}
          className="gap-2"
        >
          {hideConfirmed ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          {hideConfirmed ? "Hide confirmed" : "Show confirmed"}
        </Button>
      </div>

      {/* Table */}
      <div className="bg-white border border-black/8 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-black/5 text-xs uppercase font-semibold text-black/50">
              <tr>
                <th className="px-4 py-3">Organization</th>
                <th className="px-4 py-3">Sector / Type</th>
                <th className="px-4 py-3">Subtype</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Flag</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {filtered.map((org) => {
                const cleared = isCleared(org);
                return (
                  <tr key={org.id} className={cleared ? "opacity-50" : "hover:bg-black/[0.02]"}>
                    <td className="px-4 py-3 align-top">
                      <div className="flex items-center gap-2">
                        {org.logo ? (
                          <img src={org.logo} alt="" className="w-7 h-7 rounded object-cover shrink-0" />
                        ) : (
                          <div className="w-7 h-7 rounded bg-black/5 flex items-center justify-center shrink-0">
                            <Building2 className="w-3.5 h-3.5 text-black/30" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <Link
                            to={`/org/${org.slug || org.id}`}
                            className="font-semibold text-[#144fd9] hover:underline truncate block"
                          >
                            {org.org_name}
                          </Link>
                          <div className="text-[10px] text-black/40">
                            {org.primary_location || "No location"}
                            {org.website ? (
                              <a
                                href={safeUrl(org.website)}
                                target="_blank"
                                rel="noreferrer"
                                className="ml-2 inline-flex items-center gap-0.5 text-black/50 hover:text-black"
                              >
                                site <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="text-xs font-medium">{SECTOR_LABELS[getOrganizationSector(org)] || "—"}</div>
                      <div className="text-[10px] text-black/40">{ORG_TYPE_LABELS[org.org_type] || pretty(org.org_type)}</div>
                      <div className="text-[10px] text-black/30">Legal: {pretty(org.legal_structure)}</div>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <select
                        value={org.subtype || ""}
                        onChange={(e) => saveField(org.id, "subtype", e.target.value)}
                        disabled={savingId === org.id}
                        className="text-xs border border-black/15 rounded px-2 py-1 bg-white min-w-[150px]"
                      >
                        <option value="">— select —</option>
                        {SUBTYPE_OPTIONS.map((s) => (
                          <option key={s} value={s}>{pretty(s)}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <select
                        value={org.subtype_status || "guessed"}
                        onChange={(e) => saveField(org.id, "subtype_status", e.target.value)}
                        disabled={savingId === org.id}
                        className={`text-xs border rounded px-2 py-1 ${
                          org.subtype_status === "confirmed"
                            ? "bg-green-50 border-green-200 text-green-700"
                            : org.subtype_status === "needs_review"
                            ? "bg-amber-50 border-amber-200 text-amber-700"
                            : "bg-white border-black/15"
                        }`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <select
                        value={org.migration_flag || "none"}
                        onChange={(e) => saveField(org.id, "migration_flag", e.target.value)}
                        disabled={savingId === org.id}
                        className={`text-xs border rounded px-2 py-1 ${
                          org.migration_flag && org.migration_flag !== "none"
                            ? "bg-amber-50 border-amber-200 text-amber-700"
                            : "bg-white border-black/15"
                        }`}
                      >
                        {FLAG_OPTIONS.map((f) => (
                          <option key={f.value} value={f.value}>{f.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 align-top text-right">
                      {cleared ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-600">
                          <Check className="w-3.5 h-3.5" /> Done
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => confirmRow(org.id)}
                          disabled={savingId === org.id}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                        >
                          {savingId === org.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5 mr-1" />}
                          Confirm
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-black/40">
                    {search ? "No records match your filter." : "No flagged records in this batch."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {hasMore && (
        <div className="flex justify-center mt-6">
          <Button variant="outline" onClick={loadMore} disabled={loadingMore} className="gap-2">
            {loadingMore ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Load more
          </Button>
        </div>
      )}

      <p className="text-xs text-black/40 mt-6 flex items-center gap-1.5">
        <Flag className="w-3 h-3" />
        Queue filter: migration_flag &ne; none and subtype_status = guessed. Confirming a record sets subtype_status to "confirmed" and clears the migration flag.
      </p>
    </div>
  );
}

function StatCard({ label, value, accent = "default" }) {
  const tone =
    accent === "amber" ? "text-amber-600"
    : accent === "green" ? "text-green-600"
    : accent === "muted" ? "text-black/50"
    : "text-black";
  return (
    <div className="bg-white border border-black/8 rounded-xl p-5">
      <p className="text-xs font-semibold text-black/40 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-2xl font-bold ${tone}`}>{value}</p>
    </div>
  );
}