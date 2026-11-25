import React, { useMemo, useState } from "react";
import { Search, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import useSignupRoster from "@/components/admin/signups/useSignupRoster";
import SignupRow from "@/components/admin/signups/SignupRow";

const FILTERS = [
  { key: "all", label: "Everyone" },
  { key: "account", label: "Has account" },
  { key: "application", label: "Applied" },
  { key: "inquiry", label: "Inquired" },
];

const matchesFilter = (person, key) => {
  if (key === "account") return Boolean(person.account);
  if (key === "application") return Boolean(person.application);
  if (key === "inquiry") return person.inquiries > 0;
  return true;
};

export default function AdminSignups() {
  const { people, loading, error, reload } = useSignupRoster();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const stats = useMemo(
    () => ({
      total: people.length,
      accounts: people.filter((p) => p.account).length,
      applications: people.filter((p) => p.application).length,
      pending: people.filter((p) => p.application?.status === "pending").length,
      inquiries: people.reduce((sum, p) => sum + p.inquiries, 0),
    }),
    [people]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return people.filter(
      (p) =>
        matchesFilter(p, filter) &&
        (!q || p.email.includes(q) || (p.name || "").toLowerCase().includes(q))
    );
  }, [people, filter, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-black">Signups</h1>
          <p className="text-sm text-black/50 mt-1">
            Everyone who created an account, applied, or sent a program inquiry, in one list.
          </p>
        </div>
        <Button variant="outline" onClick={reload} className="gap-2" disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {[
          { label: "People", value: stats.total },
          { label: "Accounts", value: stats.accounts },
          { label: "Applications", value: stats.applications, note: `${stats.pending} pending` },
          { label: "Inquiries", value: stats.inquiries },
        ].map((card) => (
          <div key={card.label} className="border border-black/10 rounded-2xl p-4 bg-white">
            <p className="text-xs font-semibold uppercase tracking-wider text-black/40">{card.label}</p>
            <p className="text-2xl font-bold text-black mt-1">{loading ? "…" : card.value}</p>
            {card.note && !loading && <p className="text-xs text-amber-600 mt-0.5">{card.note}</p>}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-black/30 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or email"
            className="pl-9"
          />
        </div>
        <div className="inline-flex rounded-full border border-black/10 bg-black/[0.02] p-1">
          {FILTERS.map((item) => (
            <button
              key={item.key}
              onClick={() => setFilter(item.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide transition-colors ${
                filter === item.key ? "bg-black text-white" : "text-black/50 hover:text-black"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-8 h-8 border-4 border-black/10 border-t-black rounded-full animate-spin" />
        </div>
      ) : visible.length === 0 ? (
        <div className="text-center py-20 border border-black/10 rounded-2xl bg-black/[0.02]">
          <p className="text-lg font-semibold text-black/70">Nothing here yet</p>
          <p className="text-sm text-black/40 mt-1">No one matches this search or filter.</p>
        </div>
      ) : (
        <div className="border border-black/10 rounded-2xl overflow-x-auto bg-white">
          <table className="w-full">
            <thead>
              <tr className="bg-black/[0.03] border-b border-black/10">
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-black/40">Person</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-black/40">Signed up for</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-black/40 hidden md:table-cell">Source</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-black/40 hidden lg:table-cell">First seen</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider text-black/40">Latest</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((person) => (
                <SignupRow key={person.email} person={person} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && visible.length > 0 && (
        <p className="text-xs text-black/40 mt-3">
          Showing {visible.length} of {people.length} people. Source is the site each person arrived from, recorded automatically at signup.
        </p>
      )}
    </div>
  );
}