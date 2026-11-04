import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft, Plus, Edit, Trash2, Eye, Save, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import moment from "moment";
import ShareImageTips from "@/components/shared/ShareImageTips";
import { programSlug } from "@/lib/program";
import { safeUrl } from "@/lib/safeUrl";
import ProgramSelect from "@/components/events/ProgramSelect";

const EMPTY_EVENT = { title: "", description: "", start_time: "", end_time: "", event_type: "in_person", location: "", virtual_link: "", registration_url: "", featured_image: "", share_image: "", recording_video_url: "", slug: "", status: "draft", capacity: "", program: "" };

const toLocalInput = (value) => (value ? moment(value).format("YYYY-MM-DDTHH:mm") : "");

export default function OrgEventEdit() {
  const urlParams = new URLSearchParams(window.location.search);
  const orgId = urlParams.get("org_id");
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_EVENT);
  const [editingTicketsForEvent, setEditingTicketsForEvent] = useState(null);
  const [ticketForm, setTicketForm] = useState({ name: "", description: "", price: "0", capacity: "" });
  const [addingTicket, setAddingTicket] = useState(false);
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
    if (!form.title || !form.start_time) { toast.error("Title and start date required"); return; }
    const slug = form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const data = {
      ...form,
      org_id: orgId,
      org_name: org?.org_name,
      slug,
      start_time: form.start_time ? new Date(form.start_time).toISOString() : undefined,
      end_time: form.end_time ? new Date(form.end_time).toISOString() : undefined,
      program: form.program?.trim() || undefined,
      program_slug: form.program?.trim() ? programSlug(form.program) : undefined,
      // Stored only when it is a link that can't carry script (http(s) or a path).
      virtual_link: safeUrl(form.virtual_link) || undefined,
      registration_url: safeUrl(form.registration_url) || undefined,
    };
    if (editing) {
      await base44.entities.Event.update(editing, data);
      toast.success("Updated");
    } else {
      await base44.entities.Event.create(data);
      toast.success("Created");
    }
    setShowForm(false); setEditing(null);
    setForm(EMPTY_EVENT);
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
    setForm({
      title: e.title,
      description: e.description || "",
      start_time: toLocalInput(e.start_time || e.start_datetime),
      end_time: toLocalInput(e.end_time || e.end_datetime),
      event_type: e.event_type || e.location_type || "in_person",
      location: e.location || e.location_text || "",
      virtual_link: e.virtual_link || "",
      registration_url: e.registration_url || e.registration_link || "",
      featured_image: e.featured_image || "",
      share_image: e.share_image || "",
      recording_video_url: e.recording_video_url || "",
      slug: e.slug || "",
      status: e.status || "draft",
      capacity: e.capacity || "",
      program: e.program || "",
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => { await base44.entities.Event.delete(id); queryClient.invalidateQueries({ queryKey: ["org-events-edit", orgId] }); toast.success("Deleted"); };

  const { data: ticketTypes = [], refetch: refetchTickets } = useQuery({
    queryKey: ["ticket-types", editingTicketsForEvent],
    queryFn: () => base44.entities.EventTicketType.filter({ event_id: editingTicketsForEvent }, "sort_order"),
    enabled: !!editingTicketsForEvent,
  });

  const handleSaveTicket = async () => {
    if (!ticketForm.name) { toast.error("Ticket name required"); return; }
    await base44.entities.EventTicketType.create({
      event_id: editingTicketsForEvent,
      name: ticketForm.name,
      description: ticketForm.description,
      price: parseFloat(ticketForm.price) || 0,
      capacity: ticketForm.capacity ? parseInt(ticketForm.capacity) : null,
      is_active: true,
    });
    setTicketForm({ name: "", description: "", price: "0", capacity: "" });
    setAddingTicket(false);
    refetchTickets();
    toast.success("Ticket type added");
  };

  const handleDeleteTicket = async (id) => { await base44.entities.EventTicketType.delete(id); refetchTickets(); toast.success("Removed"); };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <Link to={createPageUrl("OrgDashboard")} className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-6"><ArrowLeft className="w-4 h-4" /> Back</Link>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Manage Events</h1>
        <Button onClick={() => { setShowForm(true); setEditing(null); setForm(EMPTY_EVENT); }} className="bg-black text-white hover:bg-black/80 rounded-full"><Plus className="w-4 h-4 mr-2" /> New Event</Button>
      </div>

      {showForm && (
        <div className="border border-black/10 rounded-xl p-5 mb-8 space-y-4">
          <div><Label>Title *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1 rounded-lg" /></div>
          <div><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} className="mt-1 rounded-lg" /></div>
          <ProgramSelect value={form.program} onChange={(v) => setForm({ ...form, program: v })} label="Program / Series (optional)" />
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Start *</Label><Input type="datetime-local" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} className="mt-1 rounded-lg bg-white text-black" /></div>
            <div><Label>End</Label><Input type="datetime-local" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} className="mt-1 rounded-lg bg-white text-black" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Format</Label><Select value={form.event_type} onValueChange={(v) => setForm({ ...form, event_type: v })}><SelectTrigger className="mt-1 rounded-lg"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="virtual">Virtual</SelectItem><SelectItem value="in_person">In-Person</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem></SelectContent></Select></div>
            <div><Label>Location (Address)</Label><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="123 Main St, City, State" className="mt-1 rounded-lg bg-white text-black" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Virtual Link</Label><Input value={form.virtual_link} onChange={(e) => setForm({ ...form, virtual_link: e.target.value })} placeholder="https://zoom.us/..." className="mt-1 rounded-lg bg-white text-black" /></div>
            <div><Label>Registration Link</Label><Input value={form.registration_url} onChange={(e) => setForm({ ...form, registration_url: e.target.value })} className="mt-1 rounded-lg bg-white text-black" /></div>
          </div>
          <div><Label>Post-Event Recording URL</Label><Input value={form.recording_video_url} onChange={(e) => setForm({ ...form, recording_video_url: e.target.value })} placeholder="YouTube, Vimeo, or TikTok URL" className="mt-1 rounded-lg" /></div>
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
          <ShareImageTips variant="share" />
          <div><Label>Total Capacity <span className="text-black/30 font-normal">(optional)</span></Label><Input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} placeholder="Unlimited" className="mt-1 rounded-lg w-40" /></div>
          <div><Label>Status</Label><Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}><SelectTrigger className="mt-1 w-40 rounded-lg"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="draft">Draft</SelectItem><SelectItem value="published">Published</SelectItem><SelectItem value="canceled">Canceled</SelectItem></SelectContent></Select></div>
          <div className="flex gap-2">
            <Button onClick={handleSave} className="bg-black text-white hover:bg-black/80 rounded-full"><Save className="w-4 h-4 mr-2" /> {editing ? "Update" : "Create"}</Button>
            <Button variant="outline" className="rounded-full bg-white text-black border-black/20 hover:bg-black/5 hover:text-black" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {events.map((ev) => (
          <div key={ev.id} className="border border-black/8 rounded-xl overflow-hidden">
            <div className="p-4 flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{ev.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge className={`text-[10px] ${ev.status === "published" ? "bg-green-50 text-green-700" : "bg-black/5 text-black/50"}`}>{ev.status}</Badge>
                  {(ev.start_time || ev.start_datetime) && <span className="text-[10px] text-black/30">{moment(ev.start_time || ev.start_datetime).format("MMM D, YYYY h:mm A")}</span>}
                  {ev.capacity && <span className="text-[10px] text-black/30">Cap: {ev.capacity}</span>}
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setEditingTicketsForEvent(editingTicketsForEvent === ev.id ? null : ev.id)} className="gap-1 text-xs">
                <Ticket className="w-3.5 h-3.5" /> Tickets
              </Button>
              <Button variant="ghost" size="sm" onClick={() => handleEdit(ev)}><Edit className="w-4 h-4" /></Button>
              <Link to={createPageUrl("EventDetail") + `?id=${ev.id}`}><Button variant="ghost" size="icon"><Eye className="w-4 h-4" /></Button></Link>
              <Button variant="ghost" size="icon" onClick={() => handleDelete(ev.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
            </div>

            {/* Ticket types panel */}
            {editingTicketsForEvent === ev.id && (
              <div className="border-t border-black/8 bg-black/[0.02] p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-black/50 uppercase tracking-wider">Ticket Types</p>
                  <Button size="sm" variant="outline" className="h-7 text-xs rounded-full" onClick={() => setAddingTicket(true)}>
                    <Plus className="w-3 h-3 mr-1" /> Add Ticket Type
                  </Button>
                </div>
                {addingTicket && (
                  <div className="bg-white border border-black/10 rounded-xl p-4 mb-3 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label className="text-xs">Name *</Label><Input value={ticketForm.name} onChange={(e) => setTicketForm({ ...ticketForm, name: e.target.value })} placeholder="General Admission" className="mt-1 h-8 text-sm rounded-lg" /></div>
                      <div><Label className="text-xs">Price ($)</Label><Input type="number" value={ticketForm.price} onChange={(e) => setTicketForm({ ...ticketForm, price: e.target.value })} placeholder="0 = free" className="mt-1 h-8 text-sm rounded-lg" /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label className="text-xs">Capacity (optional)</Label><Input type="number" value={ticketForm.capacity} onChange={(e) => setTicketForm({ ...ticketForm, capacity: e.target.value })} placeholder="Unlimited" className="mt-1 h-8 text-sm rounded-lg" /></div>
                      <div><Label className="text-xs">Description</Label><Input value={ticketForm.description} onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })} className="mt-1 h-8 text-sm rounded-lg" /></div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="h-7 text-xs rounded-full bg-black text-white" onClick={handleSaveTicket}><Save className="w-3 h-3 mr-1" /> Save</Button>
                      <Button size="sm" variant="outline" className="h-7 text-xs rounded-full bg-white text-black border-black/20 hover:bg-black/5 hover:text-black" onClick={() => setAddingTicket(false)}>Cancel</Button>
                    </div>
                  </div>
                )}
                {ticketTypes.length === 0 && !addingTicket && (
                  <p className="text-xs text-black/30 py-2">No ticket types yet. Add one to enable ticketing for this event.</p>
                )}
                <div className="space-y-2">
                  {ticketTypes.map((tt) => (
                    <div key={tt.id} className="flex items-center justify-between bg-white border border-black/8 rounded-lg px-3 py-2">
                      <div>
                        <p className="text-xs font-semibold">{tt.name}</p>
                        <p className="text-[10px] text-black/40">
                          {tt.price === 0 ? "Free" : `$${tt.price}`}
                          {tt.capacity ? ` · ${tt.tickets_sold || 0}/${tt.capacity} sold` : ` · ${tt.tickets_sold || 0} sold`}
                          {tt.description ? ` · ${tt.description}` : ""}
                        </p>
                      </div>
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDeleteTicket(tt.id)}><Trash2 className="w-3 h-3 text-red-400" /></Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
        {events.length === 0 && <p className="text-center py-12 text-black/30">No events yet.</p>}
      </div>
    </div>
  );
}