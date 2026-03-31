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

export default function OrgPostEdit() {
  const urlParams = new URLSearchParams(window.location.search);
  const orgId = urlParams.get("org_id");
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", body: "", tags: "", slug: "", status: "draft", share_image_alt: "" });

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      setUser(await base44.auth.me());
    })();
  }, []);

  const { data: org } = useQuery({
    queryKey: ["org-for-post", orgId],
    queryFn: async () => { const r = await base44.entities.Organization.filter({ id: orgId }); return r[0]; },
    enabled: !!orgId,
  });

  const { data: posts = [] } = useQuery({
    queryKey: ["org-posts-edit", orgId],
    queryFn: () => base44.entities.Post.filter({ org_id: orgId }, "-created_date"),
    enabled: !!orgId,
  });

  const handleFileUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm({ ...form, [field]: file_url });
  };

  const handleSave = async () => {
    if (!form.title) { toast.error("Title required"); return; }
    const slug = form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const tags = form.tags ? form.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];
    const data = {
      ...form, org_id: orgId, org_name: org?.org_name, author_name: user?.full_name, slug, tags,
      share_image_alt: form.share_image_alt || undefined,
      published_at: form.status === "published" ? new Date().toISOString() : undefined,
    };
    delete data.tags_input;

    if (editing) {
      await base44.entities.Post.update(editing, data);
      toast.success("Updated");
    } else {
      await base44.entities.Post.create(data);
      toast.success("Created");
    }
    setShowForm(false);
    setEditing(null);
    setForm({ title: "", body: "", tags: "", slug: "", status: "draft", share_image_alt: "" });
    queryClient.invalidateQueries({ queryKey: ["org-posts-edit", orgId] });
  };

  const handleEdit = (p) => {
    setEditing(p.id);
    setForm({ title: p.title, body: p.body || "", tags: p.tags?.join(", ") || "", slug: p.slug || "", status: p.status || "draft", featured_image: p.featured_image, share_image: p.share_image, share_image_alt: p.share_image_alt || "" });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    await base44.entities.Post.delete(id);
    queryClient.invalidateQueries({ queryKey: ["org-posts-edit", orgId] });
    toast.success("Deleted");
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <Link to={createPageUrl("OrgDashboard")} className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-6">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Manage Posts</h1>
        <Button onClick={() => { setShowForm(true); setEditing(null); setForm({ title: "", body: "", tags: "", slug: "", status: "draft" }); }} className="bg-black text-white hover:bg-black/80 rounded-full">
          <Plus className="w-4 h-4 mr-2" /> New Post
        </Button>
      </div>

      {showForm && (
        <div className="border border-black/10 rounded-xl p-5 mb-8 space-y-4">
          <div><Label>Title *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1 rounded-lg" /></div>
          <div>
            <Label>Custom URL Slug</Label>
            <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} placeholder="auto-generated-from-title" className="mt-1 rounded-lg font-mono text-sm" />
            <p className="text-xs text-black/40 mt-1">Leave blank to auto-generate from title.</p>
          </div>
          <div><Label>Body (Markdown)</Label><Textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} rows={24} className="mt-1 rounded-lg min-h-[500px]" /></div>
          <div><Label>Tags (comma-separated)</Label><Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="mt-1 rounded-lg" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Featured Image</Label>
              {form.featured_image && <div className="mt-1 mb-2"><img src={form.featured_image} className="h-16 object-cover rounded-lg" /></div>}
              <Input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, "featured_image")} className="mt-1" />
            </div>
            <div>
              <Label>Share Image</Label>
              {form.share_image && <div className="mt-1 mb-2"><img src={form.share_image} className="h-16 object-cover rounded-lg" /></div>}
              <Input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, "share_image")} className="mt-1" />
            </div>
          </div>
          {form.share_image && (
            <div>
              <Label>Share Image Alt Text</Label>
              <Input value={form.share_image_alt || ""} onChange={(e) => setForm({ ...form, share_image_alt: e.target.value })} placeholder="Describe the image for screen readers" className="mt-1 rounded-lg" />
            </div>
          )}
          <div>
            <Label>Status</Label>
            <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
              <SelectTrigger className="mt-1 w-40 rounded-lg"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} className="bg-black text-white hover:bg-black/80 rounded-full"><Save className="w-4 h-4 mr-2" /> {editing ? "Update" : "Create"}</Button>
            <Button variant="outline" className="rounded-full" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {posts.map((p) => (
          <div key={p.id} className="border border-black/8 rounded-xl p-4 flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm line-clamp-1">{p.title}</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={`text-[10px] ${p.status === "published" ? "bg-green-50 text-green-700" : "bg-black/5 text-black/50"}`}>{p.status}</Badge>
                {p.published_at && <span className="text-[10px] text-black/30">{moment(p.published_at).fromNow()}</span>}
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={() => handleEdit(p)}><Edit className="w-4 h-4" /></Button>
            <Link to={createPageUrl("PostDetail") + `?id=${p.id}`}><Button variant="ghost" size="icon"><Eye className="w-4 h-4" /></Button></Link>
            <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
          </div>
        ))}
        {posts.length === 0 && <p className="text-center py-12 text-black/30">No posts yet.</p>}
      </div>
    </div>
  );
}