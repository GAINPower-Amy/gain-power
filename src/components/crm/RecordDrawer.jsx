import React, { useState, useEffect } from "react";
import { X, Save, ExternalLink, Activity, DollarSign, User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";

const STATUS_STYLES = {
  prospect: "bg-blue-50 text-blue-700 border-blue-200",
  active: "bg-green-50 text-green-700 border-green-200",
  at_risk: "bg-orange-50 text-orange-700 border-orange-200",
  churned: "bg-red-50 text-red-700 border-red-200",
};

export default function RecordDrawer({ record, onClose, onSave, saving }) {
  const [form, setForm] = useState({});

  useEffect(() => {
    if (!record) return;
    setForm({
      crm_status: record.crm_status || "active",
      crm_account_owner: record.owner || "",
      engagement_score: record.engagement || 0,
      lifetime_value: record.ltv || 0,
      admin_notes: record.raw?.admin_notes || "",
    });
  }, [record]);

  if (!record) return null;
  const isPerson = record.kind === "person";
  const raw = record.raw || {};

  return (
    <div className="fixed inset-0 z-50 flex justify-end" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-black/10 flex items-start justify-between">
          <div className="flex items-center gap-3 min-w-0">
            {record.avatar ? (
              <img src={record.avatar} className="w-10 h-10 rounded-full object-cover" alt="" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-black/10 flex items-center justify-center font-bold text-black/40">
                {record.name?.charAt(0)}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="font-bold text-base truncate">{record.name}</h2>
              <div className="text-xs text-black/50 truncate">
                {record.email || "No email"}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-black/10 rounded-full shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div className="flex items-center gap-2">
            <span
              className={`text-[10px] font-bold px-2 py-1 rounded-full border ${
                STATUS_STYLES[form.crm_status]
              }`}
            >
              {(form.crm_status || "active").replace("_", " ").toUpperCase()}
            </span>
            <span className="text-[10px] text-black/40 uppercase tracking-wider">
              {isPerson ? "Member" : "Organization"}
            </span>
          </div>

          {/* Editable CRM fields */}
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-black/50 mb-1">
                CRM Status
              </label>
              <select
                className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
                value={form.crm_status}
                onChange={(e) => setForm({ ...form, crm_status: e.target.value })}
              >
                <option value="prospect">Prospect</option>
                <option value="active">Active</option>
                <option value="at_risk">At Risk</option>
                <option value="churned">Churned</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-black/50 mb-1">
                Account Owner
              </label>
              <Input
                placeholder="admin@gainpower.org"
                value={form.crm_account_owner}
                onChange={(e) => setForm({ ...form, crm_account_owner: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-black/50 mb-1 flex items-center gap-1">
                  <Activity className="w-3 h-3" /> Engagement
                </label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={form.engagement_score}
                  onChange={(e) => setForm({ ...form, engagement_score: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-black/50 mb-1 flex items-center gap-1">
                  <DollarSign className="w-3 h-3" /> LTV ($)
                </label>
                <Input
                  type="number"
                  value={form.lifetime_value}
                  onChange={(e) => setForm({ ...form, lifetime_value: Number(e.target.value) })}
                />
              </div>
            </div>
            {isPerson && (
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-black/50 mb-1">
                  Internal Notes
                </label>
                <textarea
                  className="w-full border rounded-lg px-3 py-2 text-sm min-h-[80px] resize-y focus:outline-none focus:ring-2 focus:ring-black/10"
                  placeholder="Outreach notes, health, financial status..."
                  value={form.admin_notes}
                  onChange={(e) => setForm({ ...form, admin_notes: e.target.value })}
                />
              </div>
            )}
          </div>

          {/* Read-only details */}
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
              <User className="w-3.5 h-3.5" /> Details
            </h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
              {isPerson ? (
                <>
                  <Detail label="Title" value={raw.current_title} />
                  <Detail label="Employer" value={raw.current_employer} />
                  <Detail label="Location" value={raw.location} />
                  <Detail label="Plan" value={(raw.membership_plan || "free").replace(/_/g, " ")} />
                  <Detail label="Experience" value={raw.experience_level} />
                  <Detail label="Pronouns" value={raw.pronouns} />
                </>
              ) : (
                <>
                  <Detail label="Type" value={raw.org_type?.replace(/_/g, " ")} />
                  <Detail label="Legal" value={raw.legal_structure} />
                  <Detail label="Location" value={raw.primary_location} />
                  <Detail label="Team Size" value={raw.team_size} />
                  <Detail label="Budget" value={raw.budget_scale?.replace(/_/g, " ")} />
                  <Detail label="Plan" value={(raw.membership_plan || "none").replace(/_/g, " ")} />
                </>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-black/10 flex justify-between items-center gap-2">
          {record.link && (
            <Link to={record.link} className="text-xs font-semibold text-black/50 hover:underline flex items-center gap-1">
              View page <ExternalLink className="w-3 h-3" />
            </Link>
          )}
          <div className="flex gap-2 ml-auto">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium border rounded-lg hover:bg-black/5"
            >
              Cancel
            </button>
            <button
              onClick={() => onSave(record, form)}
              disabled={saving}
              className="px-4 py-2 text-sm font-bold bg-[#144fd9] text-white rounded-lg hover:bg-[#144fd9]/90 flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <div className="text-[10px] uppercase font-semibold text-slate-400 mb-0.5">{label}</div>
      <div className="text-slate-700 capitalize">{value || "—"}</div>
    </div>
  );
}