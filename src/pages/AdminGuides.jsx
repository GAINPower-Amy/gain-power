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

export default function AdminGuides() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", summary: "", body: "", category: "tech", tags: "", slug: "", status: "draft", read_time_minutes: "" });

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      const me = await base44.auth.me();
      if (me.role !== "admin") {
        window.location.href = "/";
        return;
      }
      setUser(me);
    })();
  }, []);

  const { data: guides = [] } = useQuery({
    queryKey: ["admin-guides"],
    queryFn: () => base44.entities.Guide.list("-created_date", 200),
    enabled: !!user,
  });

  const handleFileUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm({ ...form, [field]: file_url });
  };

  const handleSave = async () => {
    if (!form.title || !form.summary) { toast.error("Title and summary required"); return; }
    const slug = form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const tags = form.tags ? (typeof form.tags === 'string' ? form.tags.split(",").map((t) => t.trim()).filter(Boolean) : form.tags) : [];
    
    const data = {
      ...form, 
      slug, 
      tags,
      read_time_minutes: form.read_time_minutes ? parseInt(form.read_time_minutes) : undefined,
      published_at: form.status === "published" ? new Date().toISOString() : undefined,
    };

    if (editing) {
      await base44.entities.Guide.update(editing, data);
      toast.success("Updated");
    } else {
      await base44.entities.Guide.create(data);
      toast.success("Created");
    }
    setShowForm(false);
    setEditing(null);
    setForm({ title: "", summary: "", body: "", category: "tech", tags: "", slug: "", status: "draft", read_time_minutes: "" });
    queryClient.invalidateQueries({ queryKey: ["admin-guides"] });
  };

  const handleEdit = (g) => {
    setEditing(g.id);
    setForm({ 
      title: g.title, 
      summary: g.summary || "",
      body: g.body || "", 
      category: g.category || "tech",
      tags: g.tags?.join(", ") || "", 
      slug: g.slug || "", 
      status: g.status || "draft", 
      read_time_minutes: g.read_time_minutes || "",
      featured_image: g.featured_image, 
      share_image: g.share_image 
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this guide?")) return;
    await base44.entities.Guide.delete(id);
    queryClient.invalidateQueries({ queryKey: ["admin-guides"] });
    toast.success("Deleted");
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link to={createPageUrl("AdminDashboard")} className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Admin Dashboard
      </Link>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Manage Guides</h1>
        <Button onClick={() => { setShowForm(true); setEditing(null); setForm({ title: "", summary: "", body: "", category: "tech", tags: "", slug: "", status: "draft", read_time_minutes: "" }); }} className="bg-black text-white hover:bg-black/80 rounded-full">
          <Plus className="w-4 h-4 mr-2" /> New Guide
        </Button>
      </div>

      {showForm && (
        <div className="border border-black/10 rounded-xl p-6 mb-8 space-y-5 bg-black/[0.02]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><Label>Title *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1 bg-white rounded-lg" /></div>
            <div>
              <Label>Custom URL Slug</Label>
              <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} placeholder="auto-generated-from-title" className="mt-1 bg-white rounded-lg font-mono text-sm" />
            </div>
          </div>
          
          <div><Label>Summary (1-2 sentences) *</Label><Textarea value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} rows={2} className="mt-1 bg-white rounded-lg" /></div>
          
          <div><Label>Body (Rich Text HTML or Markdown)</Label><Textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} rows={24} className="mt-1 bg-white rounded-lg min-h-[500px]" /></div>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label>Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger className="mt-1 bg-white rounded-lg"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="hiring">Hiring</SelectItem>
                  <SelectItem value="consulting">Consulting</SelectItem>
                  <SelectItem value="tech">Tech</SelectItem>
                  <SelectItem value="creative">Creative</SelectItem>
                  <SelectItem value="fundraising">Fundraising</SelectItem>
                  <SelectItem value="field">Field</SelectItem>
                  <SelectItem value="research">Research</SelectItem>
                  <SelectItem value="strategy">Strategy</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>Tags (comma-separated)</Label><Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="mt-1 bg-white rounded-lg" /></div>
            <div><Label>Read Time (minutes)</Label><Input type="number" value={form.read_time_minutes} onChange={(e) => setForm({ ...form, read_time_minutes: e.target.value })} className="mt-1 bg-white rounded-lg" /></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Featured Image</Label>
              <Input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, "featured_image")} className="mt-1 bg-white" />
              {form.featured_image && <img src={form.featured_image} className="h-16 mt-2 rounded object-cover" alt="Preview" />}
            </div>
            <div>
              <Label>Share Image</Label>
              <Input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, "share_image")} className="mt-1 bg-white" />
              {form.share_image && <img src={form.share_image} className="h-16 mt-2 rounded object-cover" alt="Preview" />}
            </div>
          </div>

          <div className="border-t border-black/10 pt-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Label className="mb-0">Status:</Label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                <SelectTrigger className="w-40 bg-white rounded-lg"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="rounded-full bg-white" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button>
              <Button onClick={handleSave} className="bg-black text-white hover:bg-black/80 rounded-full"><Save className="w-4 h-4 mr-2" /> {editing ? "Update Guide" : "Publish Guide"}</Button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {guides.map((g) => (
          <div key={g.id} className="border border-black/8 rounded-xl p-4 flex items-center gap-4 hover:shadow-sm transition-shadow">
            {g.featured_image ? (
              <img src={g.featured_image} className="w-16 h-16 rounded-lg object-cover bg-black/5" alt="" />
            ) : (
              <div className="w-16 h-16 rounded-lg bg-black/5 flex items-center justify-center text-xs text-black/30 text-center p-1">No img</div>
            )}
            
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm line-clamp-1">{g.title}</p>
              <p className="text-xs text-black/50 line-clamp-1 mt-0.5">{g.summary}</p>
              <div className="flex items-center gap-2 mt-1.5">
                <Badge className={`text-[10px] ${g.status === "published" ? "bg-green-50 text-green-700" : "bg-black/5 text-black/50"}`}>{g.status}</Badge>
                {g.category && <span className="text-[10px] bg-black/5 text-black/50 px-2 py-0.5 rounded-full capitalize">{g.category}</span>}
                {g.published_at && <span className="text-[10px] text-black/30">{moment(g.published_at).fromNow()}</span>}
              </div>
            </div>
            
            <div className="flex gap-1 shrink-0">
              <Button variant="ghost" size="sm" onClick={() => handleEdit(g)}><Edit className="w-4 h-4" /></Button>
              <Link to={createPageUrl("GuideDetail") + `?id=${g.id}`} target="_blank"><Button variant="ghost" size="icon"><Eye className="w-4 h-4" /></Button></Link>
              <Button variant="ghost" size="icon" onClick={() => handleDelete(g.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
            </div>
          </div>
        ))}
        {guides.length === 0 && <p className="text-center py-12 text-black/30">No guides yet.</p>}
      </div>
    </div>
  );
}