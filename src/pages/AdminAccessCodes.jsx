import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Key, FileText, CheckCircle2, XCircle, Trash2, ToggleLeft, ToggleRight, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";

const STATUS_COLORS = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  denied: "bg-red-100 text-red-700",
};

export default function AdminAccessCodes() {
  const [tab, setTab] = useState("codes");
  const [newCode, setNewCode] = useState({ code: "", label: "", max_uses: "" });
  const [newAllowed, setNewAllowed] = useState({ email: "", full_name: "" });
  const [adding, setAdding] = useState(false);
  const qc = useQueryClient();

  const { data: codes = [] } = useQuery({
    queryKey: ["access-codes"],
    queryFn: () => base44.entities.AccessCode.list("-created_date"),
  });

  const { data: allowed = [] } = useQuery({
    queryKey: ["geo-allowlist"],
    queryFn: () => base44.entities.GeoAllowlist.list("-created_date"),
  });

  const { data: applications = [] } = useQuery({
    queryKey: ["access-applications"],
    queryFn: () => base44.entities.AccessApplication.list("-created_date"),
  });

  const addCode = async (e) => {
    e.preventDefault();
    setAdding(true);
    await base44.entities.AccessCode.create({
      code: newCode.code.trim().toUpperCase(),
      label: newCode.label,
      max_uses: newCode.max_uses ? parseInt(newCode.max_uses) : null,
      is_active: true,
      used_count: 0,
    });
    setNewCode({ code: "", label: "", max_uses: "" });
    qc.invalidateQueries(["access-codes"]);
    setAdding(false);
  };

  const toggleCode = async (code) => {
    await base44.entities.AccessCode.update(code.id, { is_active: !code.is_active });
    qc.invalidateQueries(["access-codes"]);
  };

  const deleteCode = async (id) => {
    await base44.entities.AccessCode.delete(id);
    qc.invalidateQueries(["access-codes"]);
  };

  const addAllowed = async (e) => {
    e.preventDefault();
    setAdding(true);
    await base44.entities.GeoAllowlist.create({
      email: newAllowed.email.trim().toLowerCase(),
      full_name: newAllowed.full_name.trim(),
      is_active: true,
    });
    setNewAllowed({ email: "", full_name: "" });
    qc.invalidateQueries(["geo-allowlist"]);
    setAdding(false);
  };

  const toggleAllowed = async (row) => {
    await base44.entities.GeoAllowlist.update(row.id, { is_active: !row.is_active });
    qc.invalidateQueries(["geo-allowlist"]);
  };

  const deleteAllowed = async (id) => {
    await base44.entities.GeoAllowlist.delete(id);
    qc.invalidateQueries(["geo-allowlist"]);
  };

  const updateApp = async (id, status) => {
    await base44.entities.AccessApplication.update(id, { status });
    qc.invalidateQueries(["access-applications"]);
  };

  const pendingCount = applications.filter(a => a.status === "pending").length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2"><Key className="w-6 h-6" /> Access Control</h1>
        <p className="text-black/50 text-sm mt-1">Manage access codes and review membership applications.</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 bg-black/[0.04] rounded-xl p-1 w-fit mb-8">
        <button onClick={() => setTab("codes")} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${tab === "codes" ? "bg-white shadow text-black" : "text-black/50 hover:text-black"}`}>
          <Key className="w-4 h-4" /> Access Codes ({codes.length})
        </button>
        <button onClick={() => setTab("apps")} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${tab === "apps" ? "bg-white shadow text-black" : "text-black/50 hover:text-black"}`}>
          <FileText className="w-4 h-4" /> Applications ({applications.length})
          {pendingCount > 0 && <span className="bg-amber-400 text-black text-[10px] font-black px-1.5 py-0.5 rounded-full">{pendingCount}</span>}
        </button>
        <button onClick={() => setTab("geo")} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${tab === "geo" ? "bg-white shadow text-black" : "text-black/50 hover:text-black"}`}>
          <Globe className="w-4 h-4" /> Allowed from abroad ({allowed.length})
        </button>
      </div>

      {tab === "codes" && (
        <div className="space-y-6">
          {/* Add new code */}
          <div className="border border-black/10 rounded-2xl p-5">
            <p className="text-xs font-black tracking-widest text-black/40 mb-4">CREATE NEW CODE</p>
            <form onSubmit={addCode} className="flex gap-3 flex-wrap">
              <input value={newCode.code} onChange={e => setNewCode({...newCode, code: e.target.value.toUpperCase()})}
                placeholder="CODE (e.g. GAIN2026)" required
                className="border border-black/15 rounded-lg px-3 py-2 text-sm font-mono uppercase focus:outline-none focus:border-black/40 w-36" />
              <input value={newCode.label} onChange={e => setNewCode({...newCode, label: e.target.value})}
                placeholder="Label (internal)"
                className="border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black/40 flex-1 min-w-32" />
              <input value={newCode.max_uses} onChange={e => setNewCode({...newCode, max_uses: e.target.value})}
                placeholder="Max uses (blank=∞)" type="number" min="1"
                className="border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black/40 w-36" />
              <Button type="submit" disabled={adding} className="bg-black text-white rounded-lg">
                <Plus className="w-4 h-4 mr-1" /> Add Code
              </Button>
            </form>
          </div>

          {/* Code list */}
          <div className="border border-black/10 rounded-2xl overflow-hidden">
            {codes.length === 0 ? (
              <p className="text-center py-10 text-black/30 text-sm">No access codes yet.</p>
            ) : (
              <div className="divide-y divide-black/5">
                {codes.map(code => (
                  <div key={code.id} className={`flex items-center gap-4 px-5 py-3 ${!code.is_active ? "opacity-40" : ""}`}>
                    <span className="font-mono font-bold text-sm tracking-wider w-28 shrink-0">{code.code}</span>
                    <span className="text-sm text-black/50 flex-1">{code.label || <span className="text-black/20">No label</span>}</span>
                    <span className="text-xs text-black/40 shrink-0">
                      {code.used_count || 0}{code.max_uses ? `/${code.max_uses}` : ""} uses
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${code.is_active ? "bg-green-100 text-green-700" : "bg-black/5 text-black/30"}`}>
                      {code.is_active ? "ACTIVE" : "OFF"}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => toggleCode(code)} className="p-1.5 rounded hover:bg-black/5 transition-colors text-black/40 hover:text-black">
                        {code.is_active ? <ToggleRight className="w-4 h-4 text-green-600" /> : <ToggleLeft className="w-4 h-4" />}
                      </button>
                      <button onClick={() => deleteCode(code.id)} className="p-1.5 rounded hover:bg-red-50 transition-colors text-black/30 hover:text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "apps" && (
        <div className="border border-black/10 rounded-2xl overflow-hidden">
          {applications.length === 0 ? (
            <p className="text-center py-10 text-black/30 text-sm">No applications yet.</p>
          ) : (
            <div className="divide-y divide-black/5">
              {applications.map(app => (
                <div key={app.id} className="px-5 py-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-sm">{app.full_name}</p>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[app.status]}`}>{app.status.toUpperCase()}</span>
                        {app.bypass_code_used && <span className="text-[10px] font-mono bg-black/5 px-2 py-0.5 rounded">{app.bypass_code_used}</span>}
                      </div>
                      <p className="text-xs text-black/40 mt-0.5">{app.email}{app.current_role ? ` · ${app.current_role}` : ""}{app.organization ? ` @ ${app.organization}` : ""}</p>
                      {app.why_join && <p className="text-xs text-black/60 mt-2 leading-relaxed line-clamp-2">{app.why_join}</p>}
                      {app.how_heard && <p className="text-xs text-black/30 mt-1">Heard via: {app.how_heard}</p>}
                    </div>
                    {app.status === "pending" && (
                      <div className="flex gap-2 shrink-0">
                        <button onClick={() => updateApp(app.id, "approved")} className="flex items-center gap-1 text-xs font-bold text-green-600 hover:bg-green-50 px-3 py-1.5 rounded-lg transition-colors border border-green-200">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button onClick={() => updateApp(app.id, "denied")} className="flex items-center gap-1 text-xs font-bold text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors border border-red-200">
                          <XCircle className="w-3.5 h-3.5" /> Deny
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "geo" && (
        <div className="space-y-6">
          {/* Add a named exception */}
          <div className="border border-black/10 rounded-2xl p-5">
            <p className="text-xs font-black tracking-widest text-black/40 mb-1">PEOPLE WHO MAY APPLY FROM ANYWHERE</p>
            <p className="text-xs text-black/50 mb-4 leading-relaxed max-w-2xl">
              Applications from outside the United States and Rwanda are no longer turned away — they come through flagged
              for your review. Add someone here and their application arrives unflagged.
            </p>
            <form onSubmit={addAllowed} className="flex gap-3 flex-wrap">
              <input value={newAllowed.email} onChange={e => setNewAllowed({ ...newAllowed, email: e.target.value })}
                placeholder="name@example.com" type="email" required
                className="border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black/40 flex-1 min-w-48" />
              <input value={newAllowed.full_name} onChange={e => setNewAllowed({ ...newAllowed, full_name: e.target.value })}
                placeholder="Name (optional)"
                className="border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black/40 w-44" />
              <Button type="submit" disabled={adding} className="bg-black text-white rounded-lg">
                <Plus className="w-4 h-4 mr-1" /> Allow
              </Button>
            </form>
          </div>

          {/* Allowed list */}
          <div className="border border-black/10 rounded-2xl overflow-hidden">
            {allowed.length === 0 ? (
              <p className="text-center py-10 text-black/30 text-sm">Nobody added yet.</p>
            ) : (
              <div className="divide-y divide-black/5">
                {allowed.map(row => (
                  <div key={row.id} className={`flex items-center gap-4 px-5 py-3 ${!row.is_active ? "opacity-40" : ""}`}>
                    <span className="text-sm font-medium flex-1 truncate">{row.email}</span>
                    <span className="text-sm text-black/50 w-40 truncate hidden sm:block">{row.full_name || <span className="text-black/20">No name</span>}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${row.is_active ? "bg-green-100 text-green-700" : "bg-black/5 text-black/30"}`}>
                      {row.is_active ? "ACTIVE" : "OFF"}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => toggleAllowed(row)} className="p-1.5 rounded hover:bg-black/5 transition-colors text-black/40 hover:text-black">
                        {row.is_active ? <ToggleRight className="w-4 h-4 text-green-600" /> : <ToggleLeft className="w-4 h-4" />}
                      </button>
                      <button onClick={() => deleteAllowed(row.id)} className="p-1.5 rounded hover:bg-red-50 transition-colors text-black/30 hover:text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}