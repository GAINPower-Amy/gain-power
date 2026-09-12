import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Building2, Search, ShieldCheck, ShieldAlert, CheckCircle2, Clock, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const STATUS_LABELS = {
  draft: "Draft",
  pending_approval: "Pending Review",
  approved: "Approved",
  denied: "Denied",
  suspended: "Suspended",
  archived: "Archived",
};

const STATUS_STYLES = {
  pending_approval: "bg-yellow-50 text-yellow-700 border-yellow-200",
  approved: "bg-green-50 text-green-700 border-green-200",
  draft: "bg-gray-50 text-gray-600 border-gray-200",
  denied: "bg-red-50 text-red-700 border-red-200",
  suspended: "bg-orange-50 text-orange-700 border-orange-200",
  archived: "bg-gray-100 text-gray-500 border-gray-200",
};

const VERIFICATION_LABELS = {
  verified: { label: "Verified", cls: "bg-blue-50 text-blue-700 border-blue-200" },
  unverified: { label: "Unverified", cls: "bg-gray-50 text-gray-500 border-gray-200" },
  rejected: { label: "Rejected", cls: "bg-red-50 text-red-700 border-red-200" },
};

export default function AdminOrgStatus() {
  const [user, setUser] = useState(null);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("pending");
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then((u) => {
      if (u?.role === "admin") setUser(u);
    });
  }, []);

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ["admin-org-status"],
    queryFn: () => base44.entities.Organization.list("-created_date", 1000),
    enabled: !!user,
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Organization.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-org-status"]);
      toast.success("Organization status updated");
    },
    onError: () => toast.error("Update failed"),
  });

  const quickApprove = (org) => {
    statusMutation.mutate({
      id: org.id,
      data: {
        status: "approved",
        listing_status: "public",
        verified_at: new Date().toISOString(),
        verification_status: org.verification_status === "verified" ? "verified" : "unverified",
      },
    });
  };

  const quickDeny = (org) => {
    statusMutation.mutate({ id: org.id, data: { status: "denied" } });
  };

  const counts = useMemo(() => {
    const c = { pending: 0, active: 0, other: 0 };
    orgs.forEach((o) => {
      if (o.status === "pending_approval") c.pending += 1;
      else if (o.status === "approved") c.active += 1;
      else c.other += 1;
    });
    return c;
  }, [orgs]);

  const filtered = useMemo(() => {
    return orgs
      .filter((o) => {
        if (tab === "pending") return o.status === "pending_approval";
        if (tab === "active") return o.status === "approved";
        return o.status !== "pending_approval" && o.status !== "approved";
      })
      .filter((o) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          o.org_name?.toLowerCase().includes(q) ||
          o.org_type?.toLowerCase().includes(q) ||
          o.primary_location?.toLowerCase().includes(q)
        );
      });
  }, [orgs, tab, search]);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-[#12ccf7]/10 flex items-center justify-center">
          <Building2 className="w-5 h-5 text-[#144fd9]" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Organization Status Dashboard</h1>
          <p className="text-black/50 text-sm">
            Review organizations pending approval and monitor active ones.
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard
          icon={<Clock className="w-5 h-5" />}
          label="Pending Review"
          value={counts.pending}
          tone="yellow"
          onClick={() => setTab("pending")}
          active={tab === "pending"}
        />
        <StatCard
          icon={<CheckCircle2 className="w-5 h-5" />}
          label="Fully Active"
          value={counts.active}
          tone="green"
          onClick={() => setTab("active")}
          active={tab === "active"}
        />
        <StatCard
          icon={<Building2 className="w-5 h-5" />}
          label="Other (Draft / Denied / Suspended / Archived)"
          value={counts.other}
          tone="gray"
          onClick={() => setTab("other")}
          active={tab === "other"}
        />
      </div>

      {/* Search */}
      <div className="bg-white border border-black/8 rounded-xl p-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
          <Input
            placeholder="Search by name, type, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-black/8 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-black/5 text-xs uppercase font-semibold text-black/50">
              <tr>
                <th className="px-4 py-3 rounded-tl-lg">Organization</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Public Status</th>
                <th className="px-4 py-3">Verification</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 rounded-tr-lg">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {filtered.map((org) => {
                const v = VERIFICATION_LABELS[org.verification_status] || VERIFICATION_LABELS.unverified;
                return (
                  <tr key={org.id} className="hover:bg-black/[0.02] transition-colors">
                    <td className="px-4 py-3">
                      <Link
                        to={`/org/${org.slug || org.id}`}
                        className="font-semibold text-[#144fd9] hover:underline"
                      >
                        {org.org_name}
                      </Link>
                      {org.listing_status && (
                        <div className="text-[10px] text-black/40 mt-0.5 capitalize">
                          Listing: {org.listing_status.replace(/_/g, " ")}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-black/60 capitalize">
                      {org.org_type ? org.org_type.replace(/_/g, " ") : "—"}
                    </td>
                    <td className="px-4 py-3 text-black/60">{org.primary_location || "—"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                          STATUS_STYLES[org.status] || STATUS_STYLES.draft
                        }`}
                      >
                        {STATUS_LABELS[org.status] || org.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${v.cls}`}
                      >
                        {v.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-black/50 text-xs">
                      {org.created_date
                        ? new Date(org.created_date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {org.status === "pending_approval" ? (
                          <>
                            <Button
                              size="sm"
                              onClick={() => quickApprove(org)}
                              disabled={statusMutation.isPending}
                              className="bg-green-600 hover:bg-green-700 text-white h-8 text-xs"
                            >
                              <CheckCircle2 className="w-3 h-3 mr-1" /> Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => quickDeny(org)}
                              disabled={statusMutation.isPending}
                              className="h-8 text-xs border-red-200 text-red-600 hover:bg-red-50"
                            >
                              <XCircle className="w-3 h-3 mr-1" /> Deny
                            </Button>
                          </>
                        ) : (
                          <Link to={`/org/${org.slug || org.id}`}>
                            <Button variant="ghost" size="sm" className="h-8 text-xs">
                              View Page
                            </Button>
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-black/40">
                    {isLoading ? "Loading organizations..." : "No organizations in this view."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, tone, onClick, active }) {
  const tones = {
    yellow: "bg-yellow-50 text-yellow-700 border-yellow-200",
    green: "bg-green-50 text-green-700 border-green-200",
    gray: "bg-gray-50 text-gray-600 border-gray-200",
  };
  return (
    <button
      onClick={onClick}
      className={`text-left rounded-xl border p-5 transition-all ${
        active ? "ring-2 ring-[#144fd9] border-transparent" : "border-black/8 hover:border-black/20"
      } bg-white`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className={`w-9 h-9 rounded-lg flex items-center justify-center border ${tones[tone]}`}>
          {icon}
        </span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs font-semibold text-black/40 uppercase tracking-wider mt-1">{label}</p>
    </button>
  );
}