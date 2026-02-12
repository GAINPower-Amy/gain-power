import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft, Plus, Trash2, Save, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export default function OrgTeamEdit() {
  const urlParams = new URLSearchParams(window.location.search);
  const orgId = urlParams.get("org_id");
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", title: "", bio: "", pronouns: "", linkedin_url: "", is_leadership: false, is_public: true, sort_order: 0 });

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) base44.auth.redirectToLogin();
    })();
  }, []);

  const { data: members = [] } = useQuery({
    queryKey: ["team-edit", orgId],
    queryFn: () => base44.entities.TeamMember.filter({ org_id: orgId }, "sort_order"),
    enabled: !!orgId,
  });

  const handleSave = async () => {
    if (!form.name) { toast.error("Name is required"); return; }
    if (editing) {
      await base44.entities.TeamMember.update(editing, { ...form, org_id: orgId });
      toast.success("Updated");
    } else {
      await base44.entities.TeamMember.create({ ...form, org_id: orgId, sort_order: members.length });
      toast.success("Added");
    }
    setEditing(null);
    setForm({ name: "", title: "", bio: "", pronouns: "", linkedin_url: "", is_leadership: false, is_public: true, sort_order: 0 });
    queryClient.invalidateQueries({ queryKey: ["team-edit", orgId] });
  };

  const handleEdit = (m) => {
    setEditing(m.id);
    setForm({ name: m.name, title: m.title || "", bio: m.bio || "", pronouns: m.pronouns || "", linkedin_url: m.linkedin_url || "", is_leadership: m.is_leadership || false, is_public: m.is_public !== false, sort_order: m.sort_order || 0 });
  };

  const handleDelete = async (id) => {
    await base44.entities.TeamMember.delete(id);
    queryClient.invalidateQueries({ queryKey: ["team-edit", orgId] });
    toast.success("Removed");
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm({ ...form, headshot: file_url });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <Link to={createPageUrl("OrgDashboard")} className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-6">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>
      <h1 className="text-2xl font-bold mb-8">Manage Team</h1>

      {/* Form */}
      <div className="border border-black/10 rounded-xl p-5 mb-8 space-y-4">
        <h3 className="font-semibold text-sm">{editing ? "Edit Member" : "Add Team Member"}</h3>
        <div className="grid grid-cols-2 gap-4">
          <div><Label>Name *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 rounded-lg" /></div>
          <div><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1 rounded-lg" /></div>
        </div>
        <div><Label>Bio</Label><Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} className="mt-1 rounded-lg" /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><Label>Pronouns</Label><Input value={form.pronouns} onChange={(e) => setForm({ ...form, pronouns: e.target.value })} className="mt-1 rounded-lg" /></div>
          <div><Label>LinkedIn URL</Label><Input value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} className="mt-1 rounded-lg" /></div>
        </div>
        <div><Label>Headshot</Label><Input type="file" accept="image/*" onChange={handleFileUpload} className="mt-1" /></div>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.is_leadership} onCheckedChange={(v) => setForm({ ...form, is_leadership: v })} /> Leadership</label>
          <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.is_public} onCheckedChange={(v) => setForm({ ...form, is_public: v })} /> Public</label>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleSave} className="bg-black text-white hover:bg-black/80 rounded-full">
            <Save className="w-4 h-4 mr-2" /> {editing ? "Update" : "Add"}
          </Button>
          {editing && <Button variant="outline" className="rounded-full" onClick={() => { setEditing(null); setForm({ name: "", title: "", bio: "", pronouns: "", linkedin_url: "", is_leadership: false, is_public: true, sort_order: 0 }); }}>Cancel</Button>}
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        {members.map((m) => (
          <div key={m.id} className="border border-black/8 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
              {m.headshot ? <img src={m.headshot} className="w-full h-full object-cover" /> : <span className="font-bold text-black/15">{m.name?.[0]}</span>}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">{m.name}</p>
              <p className="text-xs text-black/40">{m.title}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => handleEdit(m)}>Edit</Button>
            <Button variant="ghost" size="icon" onClick={() => handleDelete(m.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
          </div>
        ))}
      </div>
    </div>
  );
}