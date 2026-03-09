import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft, Plus, Edit, Trash2, Eye, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import moment from "moment";

export default function OrgEventEdit() {
  const urlParams = new URLSearchParams(window.location.search);
  const orgId = urlParams.get("org_id");
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", start_datetime: "", end_datetime: "", location_type: "virtual", location_text: "", registration_link: "", featured_image: "", share_image: "", slug: "", status: "draft" });
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => { (async () => { const auth = await base44.auth.isAuthenticated(); if (!auth) return base44.auth.redirectToLogin(); setUser(await base44.auth.me()); })(); }, []);

  const { data: org } = useQuery({
    queryKey: ["org-for-event", orgId],
    queryFn: async () => { const r = await base44.entities.Organization.filter({ id: orgId }); return r[0]; },
    enabled: !!orgId,
  });

  const { data: events = [] } = useQuery({
    queryKey: ["org-events-edit", orgId],
    queryFn: () => base44.entities.Event.filter({ org_id: orgId }, "-created_date"),
    enabled: !!orgId,
  });

  const handleSave = async () => {
    if (!form.title || !form.start_datetime) { toast.error("Title and start date required"); return; }
    const slug = form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const data = { ...form, org_id: orgId, org_name: org?.org_name, slug };
    if (editing) {
      await base44.entities.Event.update(editing, data);
      toast.success("Updated");
    } else {
      await base44.entities.Event.create(data);
      toast.success("Created");
    }
    setShowForm(false); setEditing(null);
    setForm({ title: "", description: "", start_datetime: "", end_datetime: "", location_type: "virtual", location_text: "", registration_link: "", featured_image: "", share_image: "", slug: "", status: "draft" });
    queryClient.invalidateQueries({ queryKey: ["org-events-edit", orgId] });
  };

  const handleImageUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingImage(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm((f) => ({ ...f, [field]: file_url }));
    setUploadingImage(false);
  };

  const handleEdit = (e) => {
    setEditing(e.id);
    setForm({ title: e.title, description: e.description || "", start_datetime: e.start_datetime?.slice(0, 16) || "", end_datetime: e.end_datetime?.slice(0, 16) || "", location_type: e.location_type || "virtual", location_text: e.location_text || "", registration_link: e.registration_link || "", featured_image: e.featured_image || "", share_image: e.share_image || "", slug: e.slug || "", status: e.status || "draft" });
    setShowForm(true);
  };

  const handleDelete = async (id) => { await base44.entities.Event.delete(id); queryClient.invalidateQueries({ queryKey: ["org-events-edit", orgId] }); toast.success("Deleted"); };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <Link to={createPageUrl("OrgDashboard")} className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-6"><ArrowLeft className="w-4 h-4" /> Back</Link>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Manage Events</h1>
        <Button onClick={() => { setShowForm(true); setEditing(null); setForm({ title: "", description: "", start_datetime: "", end_datetime: "", location_type: "virtual", location_text: "", registration_link: "", featured_image: "", share_image: "", slug: "", status: "draft" }); }} className="bg-black text-white hover:bg-black/80 rounded-full"><Plus className="w-4 h-4 mr-2" /> New Event</Button>
      </div>

      {showForm && (
        <div className="border border-black/10 rounded-xl p-5 mb-8 space-y-4">
          <div><Label>Title *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1 rounded-lg" /></div>
          <div><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} className="mt-1 rounded-lg" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Start *</Label><Input type="datetime-local" value={form.start_datetime} onChange={(e) => setForm({ ...form, start_datetime: e.target.value })} className="mt-1 rounded-lg" /></div>
            <div><Label>End</Label><Input type="datetime-local" value={form.end_datetime} onChange={(e) => setForm({ ...form, end_datetime: e.target.value })} className="mt-1 rounded-lg" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Format</Label><Select value={form.location_type} onValueChange={(v) => setForm({ ...form, location_type: v })}><SelectTrigger className="mt-1 rounded-lg"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="virtual">Virtual</SelectItem><SelectItem value="in_person">In-Person</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem></SelectContent></Select></div>
            <div><Label>Location</Label><Input value={form.location_text} onChange={(e) => setForm({ ...form, location_text: e.target.value })} placeholder="e.g. Zoom, 123 Main St" className="mt-1 rounded-lg" /></div>
          </div>
          <div><Label>Registration Link</Label><Input value={form.registration_link} onChange={(e) => setForm({ ...form, registration_link: e.target.value })} className="mt-1 rounded-lg" /></div>
          <div>
            <Label>Custom URL Slug</Label>
            <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} placeholder="auto-generated-from-title" className="mt-1 rounded-lg font-mono text-sm" />
            <p className="text-xs text-black/40 mt-1">Leave blank to auto-generate from title.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Featured Image</Label>
              {form.featured_image && <img src={form.featured_image} className="w-full h-20 rounded-lg object-cover mt-1 mb-1" />}
              <label className="mt-1 cursor-pointer flex items-center gap-2 px-3 py-2 border border-black/10 rounded-lg text-sm hover:bg-black/5 transition-colors w-fit">
                {uploadingImage ? "Uploading..." : "Upload"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, "featured_image")} disabled={uploadingImage} />
              </label>
            </div>
            <div>
              <Label>Share Image <span className="text-black/30 font-normal">(1200×627px)</span></Label>
              {form.share_image && <img src={form.share_image} className="w-full h-20 rounded-lg object-cover mt-1 mb-1" />}
              <label className="mt-1 cursor-pointer flex items-center gap-2 px-3 py-2 border border-black/10 rounded-lg text-sm hover:bg-black/5 transition-colors w-fit">
                {uploadingImage ? "Uploading..." : "Upload"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, "share_image")} disabled={uploadingImage} />
              </label>
            </div>
          </div>
          <div><Label>Status</Label><Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}><SelectTrigger className="mt-1 w-40 rounded-lg"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="draft">Draft</SelectItem><SelectItem value="published">Published</SelectItem><SelectItem value="canceled">Canceled</SelectItem></SelectContent></Select></div>
          <div className="flex gap-2">
            <Button onClick={handleSave} className="bg-black text-white hover:bg-black/80 rounded-full"><Save className="w-4 h-4 mr-2" /> {editing ? "Update" : "Create"}</Button>
            <Button variant="outline" className="rounded-full" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {events.map((ev) => (
          <div key={ev.id} className="border border-black/8 rounded-xl p-4 flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">{ev.title}</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={`text-[10px] ${ev.status === "published" ? "bg-green-50 text-green-700" : "bg-black/5 text-black/50"}`}>{ev.status}</Badge>
                {ev.start_datetime && <span className="text-[10px] text-black/30">{moment(ev.start_datetime).format("MMM D, YYYY h:mm A")}</span>}
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => handleEdit(ev)}><Edit className="w-4 h-4" /></Button>
            <Link to={createPageUrl("EventDetail") + `?id=${ev.id}`}><Button variant="ghost" size="icon"><Eye className="w-4 h-4" /></Button></Link>
            <Button variant="ghost" size="icon" onClick={() => handleDelete(ev.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
          </div>
        ))}
        {events.length === 0 && <p className="text-center py-12 text-black/30">No events yet.</p>}
      </div>
    </div>
  );
}