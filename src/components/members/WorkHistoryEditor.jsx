import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { publicList } from "@/lib/publicContent";
import { createPageUrl } from "../../utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Building2, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

const RELATIONSHIP_TYPES = [
  ["employee", "Staff / Employee"],
  ["founder", "Founder / Co-Founder"],
  ["owner", "Owner"],
  ["consultant", "Consultant"],
  ["board_member", "Board Member"],
  ["advisor", "Advisor"],
  ["intern", "Intern"],
  ["fellow", "Fellow"],
  ["volunteer", "Volunteer"],
  ["former_employee", "Former Staff / Employee"],
  ["other", "Other"],
];

const EMPTY = {
  org_id: "",
  title: "",
  description: "",
  relationship_type: "employee",
  is_current: true,
  start_date: "",
  end_date: "",
  is_public: true,
};

function formatDate(value) {
  if (!value) return "";
  const d = new Date(`${value}T00:00:00`);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString(undefined, { month: "short", year: "numeric" });
}

export default function WorkHistoryEditor({ user, profile, onHeadlineChange }) {
  const qc = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [orgSearch, setOrgSearch] = useState("");

  const { data: relationships = [], isLoading } = useQuery({
    queryKey: ["my-person-org-relationships", user?.email],
    queryFn: () => base44.entities.PersonOrganizationRelationship.filter({ person_email: user.email }, "-is_current", 200),
    enabled: !!user?.email,
  });

  const { data: orgs = [] } = useQuery({
    queryKey: ["approved-org-options"],
    queryFn: () => publicList("Organization", {}, "org_name", 500),
  });

  const orgMap = useMemo(() => new Map(orgs.map((org) => [org.id, org])), [orgs]);
  const filteredOrgs = useMemo(() => {
    const q = orgSearch.trim().toLowerCase();
    if (!q) return orgs.slice(0, 100);
    return orgs.filter((org) => org.org_name?.toLowerCase().includes(q)).slice(0, 100);
  }, [orgs, orgSearch]);

  useEffect(() => {
    if (!form.is_current && form.relationship_type === "employee") {
      setForm((prev) => ({ ...prev, relationship_type: "former_employee" }));
    }
    if (form.is_current && form.relationship_type === "former_employee") {
      setForm((prev) => ({ ...prev, relationship_type: "employee" }));
    }
  }, [form.is_current]);

  const reset = () => {
    setForm(EMPTY);
    setEditingId(null);
    setOrgSearch("");
  };

  const handleEdit = (rel) => {
    setEditingId(rel.id);
    setForm({
      org_id: rel.org_id || "",
      title: rel.title || "",
      description: rel.description || "",
      relationship_type: rel.relationship_type || "employee",
      is_current: rel.is_current !== false,
      start_date: rel.start_date || "",
      end_date: rel.end_date || "",
      is_public: rel.is_public !== false,
    });
    setOrgSearch(rel.org_name || orgMap.get(rel.org_id)?.org_name || "");
  };

  const handleSave = async () => {
    if (!form.org_id) return toast.error("Choose an organization");
    if (!form.title.trim()) return toast.error("Add your title or role");
    const org = orgMap.get(form.org_id);
    if (!org) return toast.error("Organization not found");

    setSaving(true);
    try {
      const payload = {
        person_email: user.email,
        person_name: profile?.full_name || user.full_name || user.email,
        org_id: org.id,
        org_name: org.org_name,
        title: form.title.trim(),
        relationship_type: form.relationship_type,
        is_current: !!form.is_current,
        start_date: form.start_date || undefined,
        end_date: form.is_current ? undefined : (form.end_date || undefined),
        is_public: !!form.is_public,
        description: form.description?.trim() || undefined,
        source: "member_submitted",
      };
      if (editingId) await base44.entities.PersonOrganizationRelationship.update(editingId, payload);
      else await base44.entities.PersonOrganizationRelationship.create(payload);
      toast.success(editingId ? "Experience updated" : "Experience added");
      reset();
      qc.invalidateQueries({ queryKey: ["my-person-org-relationships", user.email] });
    } catch (e) {
      toast.error(e?.response?.data?.error || e?.message || "Could not save experience");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await base44.entities.PersonOrganizationRelationship.delete(id);
      qc.invalidateQueries({ queryKey: ["my-person-org-relationships", user.email] });
      toast.success("Experience removed");
      if (editingId === id) reset();
    } catch (e) {
      toast.error(e?.response?.data?.error || e?.message || "Could not remove experience");
    }
  };

  const setHeadline = async (rel) => {
    const orgName = rel.org_name || orgMap.get(rel.org_id)?.org_name || "";
    onHeadlineChange?.({ current_title: rel.title || "", current_employer: orgName });
    toast.success("Profile headline updated — see it on the Basics tab");
  };

  const sorted = [...relationships].sort((a, b) => {
    if (!!a.is_current !== !!b.is_current) return a.is_current ? -1 : 1;
    const aDate = a.start_date || "";
    const bDate = b.start_date || "";
    return bDate.localeCompare(aDate);
  });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-semibold border-b border-black/10 pb-2">Work &amp; Organizations</h2>
        <p className="text-sm text-black/50 mt-2">Add every organization you work with or have worked with. You can have multiple current roles at the same time.</p>
      </div>

      <div className="border border-black/10 rounded-2xl p-5 bg-black/[0.01] space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold text-sm">{editingId ? "Edit Experience" : "Add Experience"}</h3>
          {editingId && <Button type="button" variant="ghost" size="sm" onClick={reset}>Cancel</Button>}
        </div>

        <div>
          <Label>Organization</Label>
          <Input value={orgSearch} onChange={(e) => { setOrgSearch(e.target.value); setForm((prev) => ({ ...prev, org_id: "" })); }} placeholder="Search GAIN organizations..." className="mt-1" />
          <div className="mt-2 max-h-44 overflow-y-auto rounded-xl border border-black/8 bg-white divide-y divide-black/[0.05]">
            {filteredOrgs.slice(0, 20).map((org) => {
              const selected = form.org_id === org.id;
              return (
                <button key={org.id} type="button" onClick={() => { setForm((prev) => ({ ...prev, org_id: org.id })); setOrgSearch(org.org_name); }} className={`w-full flex items-center gap-3 p-3 text-left text-sm ${selected ? "bg-[#144fd9]/5" : "hover:bg-black/[0.02]"}`}>
                  <div className="w-8 h-8 rounded-lg bg-black/5 overflow-hidden flex items-center justify-center shrink-0">
                    {org.logo ? <img src={org.logo} alt="" className="w-full h-full object-cover" /> : <Building2 className="w-4 h-4 text-black/30" />}
                  </div>
                  <div className="min-w-0"><div className="font-medium truncate">{org.org_name}</div><div className="text-xs text-black/40 truncate">{org.primary_location || org.org_type?.replace(/_/g, " ")}</div></div>
                </button>
              );
            })}
            {filteredOrgs.length === 0 && (
              <div className="p-4 text-sm text-black/50">
                <p>This organization is not in GAIN yet.</p>
                <Link to={createPageUrl("OrgEdit") + `?suggested_name=${encodeURIComponent(orgSearch)}`} className="inline-flex mt-2 text-[#144fd9] font-semibold hover:underline">Add or request this organization →</Link>
              </div>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div><Label>Title / Role</Label><Input value={form.title} onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))} className="mt-1" placeholder="e.g. Executive Director" /></div>
          <div><Label>Relationship</Label><Select value={form.relationship_type} onValueChange={(v) => setForm((prev) => ({ ...prev, relationship_type: v }))}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger><SelectContent>{RELATIONSHIP_TYPES.map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select></div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div><Label>Start date</Label><Input type="date" value={form.start_date} onChange={(e) => setForm((prev) => ({ ...prev, start_date: e.target.value }))} className="mt-1" /></div>
          {!form.is_current && <div><Label>End date</Label><Input type="date" value={form.end_date} onChange={(e) => setForm((prev) => ({ ...prev, end_date: e.target.value }))} className="mt-1" /></div>}
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.is_current} onCheckedChange={(v) => setForm((prev) => ({ ...prev, is_current: !!v, end_date: v ? "" : prev.end_date }))} /> I currently hold this role</label>
          <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.is_public} onCheckedChange={(v) => setForm((prev) => ({ ...prev, is_public: !!v }))} /> Show on my public profile</label>
        </div>

        <div>
          <Label>What you did there <span className="text-black/30 font-normal">(optional, resume-style)</span></Label>
          <Textarea
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="e.g. Ran a 12-state field program that knocked 1.2M doors and lifted turnout 4 points…"
            rows={3}
            maxLength={2000}
            className="mt-1"
          />
          <p className="text-xs text-black/35 mt-1">Add 1-3 lines on scope and impact, the way you would on a resume or LinkedIn.</p>
        </div>

        <Button type="button" onClick={handleSave} disabled={saving} className="rounded-full bg-black text-white hover:bg-black/85"><Plus className="w-4 h-4 mr-2" />{saving ? "Saving…" : editingId ? "Update Experience" : "Add Experience"}</Button>
      </div>

      {(() => {
        const currentList = sorted.filter((r) => r.is_current);
        const pastList = sorted.filter((r) => !r.is_current);
        const renderRel = (rel) => {
          const org = orgMap.get(rel.org_id);
          const label = RELATIONSHIP_TYPES.find(([value]) => value === rel.relationship_type)?.[1] || rel.relationship_type?.replace(/_/g, " ");
          return (
            <div key={rel.id} className="border border-black/8 rounded-xl p-4 flex gap-4 items-start">
              <div className="w-11 h-11 rounded-xl bg-black/5 overflow-hidden flex items-center justify-center shrink-0">{org?.logo ? <img src={org.logo} alt="" className="w-full h-full object-cover" /> : <Building2 className="w-5 h-5 text-black/25" />}</div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap gap-2 items-center"><p className="font-semibold">{rel.title}</p>{rel.is_current && <Badge className="bg-[#bffa30]/25 text-green-900 border-0 text-[10px]">Current</Badge>}{!rel.is_public && <Badge variant="outline" className="text-[10px]">Private</Badge>}</div>
                <p className="text-sm text-black/55 mt-0.5">{rel.org_name || org?.org_name} · {label}</p>
                <p className="text-xs text-black/35 mt-1">{formatDate(rel.start_date) || "Start date not set"} – {rel.is_current ? "Present" : (formatDate(rel.end_date) || "End date not set")}</p>
                {rel.description && <p className="text-sm text-black/65 mt-2 leading-relaxed whitespace-pre-wrap">{rel.description}</p>}
                {rel.is_current && <button type="button" onClick={() => setHeadline(rel)} className="text-xs font-medium text-[#144fd9] hover:underline mt-2 inline-flex items-center gap-1"><Star className="w-3 h-3" /> Use as profile headline</button>}
              </div>
              <div className="flex gap-1"><Button type="button" variant="ghost" size="icon" onClick={() => handleEdit(rel)}><Pencil className="w-4 h-4" /></Button><Button type="button" variant="ghost" size="icon" onClick={() => handleDelete(rel.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button></div>
            </div>
          );
        };
        return (
          <div className="space-y-4">
            {isLoading && <div className="text-sm text-black/40">Loading experience…</div>}
            {!isLoading && sorted.length === 0 && <div className="border border-dashed border-black/15 rounded-xl p-5 text-sm text-black/45">No organization relationships yet. Add your current and past roles above.</div>}
            {!isLoading && currentList.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-black/40 mb-2">Current employer{currentList.length !== 1 ? "s" : ""}</p>
                <div className="space-y-3">{currentList.map(renderRel)}</div>
              </div>
            )}
            {!isLoading && pastList.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-black/40 mb-2">Past employers</p>
                <div className="space-y-3">{pastList.map(renderRel)}</div>
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}