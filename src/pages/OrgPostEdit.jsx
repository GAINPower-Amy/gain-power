import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft, Plus, Edit, Trash2, Eye, Save, Send, Image } from "lucide-react";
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
  const [form, setForm] = useState({ title: "", body: "", tags: "", slug: "", status: "draft", share_image_alt: "", share_to_feed: false });
  const [quickUpdate, setQuickUpdate] = useState({ body: "", featured_image: null });
  const [postingUpdate, setPostingUpdate] = useState(false);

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

  const handleQuickUpdate = async () => {
    if (!quickUpdate.body.trim()) { toast.error("Write something first"); return; }
    setPostingUpdate(true);
    const slug = `update-${Date.now()}`;
    await base44.entities.Post.create({
      org_id: orgId,
      org_name: org?.org_name,
      author_name: user?.full_name,
      title: quickUpdate.body.slice(0, 80) + (quickUpdate.body.length > 80 ? '…' : ''),
      body: quickUpdate.body,
      featured_image: quickUpdate.featured_image || undefined,
      tags: ["feed"],
      slug,
      status: "published",
      published_at: new Date().toISOString(),
    });
    setQuickUpdate({ body: "", featured_image: null });
    queryClient.invalidateQueries({ queryKey: ["org-posts-edit", orgId] });
    toast.success("Update posted to the community feed! 🎉");
    setPostingUpdate(false);
  };

  const handleQuickImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setQuickUpdate(q => ({ ...q, featured_image: file_url }));
  };

  const handleSave = async () => {
    if (!form.title) { toast.error("Title required"); return; }
    const slug = form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const baseTags = form.tags ? form.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];
    const tags = form.share_to_feed ? [...new Set([...baseTags, "feed"])] : baseTags;
    const data = {
      ...form, org_id: orgId, org_name: org?.org_name, author_name: user?.full_name, slug, tags,
      share_image_alt: form.share_image_alt || undefined,
      published_at: form.status === "published" ? new Date().toISOString() : undefined,
    };
    delete data.tags_input;
    delete data.share_to_feed;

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
        <Button onClick={() => { setShowForm(true); setEditing(null); setForm({ title: "", body: "", tags: "", slug: "", status: "draft", share_to_feed: false }); }} className="bg-black text-white hover:bg-black/80 rounded-full">
          <Plus className="w-4 h-4 mr-2" /> New Post
        </Button>
      </div>

      {/* Quick Community Update — premium only */}
      {org && org.membership_plan === 'none' && (
        <div className="bg-black/5 border border-black/10 rounded-2xl p-5 mb-8 flex items-center gap-4">
          <div className="flex-1">
            <p className="font-semibold text-sm">Community Feed Posts — Premium Feature</p>
            <p className="text-xs text-black/50 mt-1">Upgrade to a paid membership plan to post updates directly to the community feed.</p>
          </div>
          <Link to={createPageUrl("OrgMembershipUpgrade") + `?org_id=${orgId}`}>
            <Button size="sm" className="bg-black text-white rounded-full shrink-0">Upgrade Plan</Button>
          </Link>
        </div>
      )}
      {org && org.membership_plan !== 'none' && (
      <div className="bg-[#48f1d0]/10 border border-[#48f1d0]/40 rounded-2xl p-5 mb-8">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[10px] font-black tracking-widest text-[#0a9983]">COMMUNITY FEED</span>
          <span className="text-xs text-black/50 ml-1">— Post a quick update visible to all members</span>
        </div>
        <textarea
          value={quickUpdate.body}
          onChange={(e) => setQuickUpdate(q => ({ ...q, body: e.target.value }))}
          placeholder={`What's new at ${org?.org_name || 'your organization'}? Share an update, announcement, or news…`}
          rows={3}
          className="w-full border border-black/10 rounded-xl p-3 text-sm resize-none focus:outline-none focus:border-[#48f1d0] bg-white"
        />
        {quickUpdate.featured_image && (
          <img src={quickUpdate.featured_image} className="mt-2 h-28 object-cover rounded-xl w-full" />
        )}
        <div className="flex items-center gap-2 mt-3">
        <label className="cursor-pointer">
          <input type="file" accept="image/*" className="hidden" onChange={handleQuickImage} />
          <span className="flex items-center gap-1 text-xs text-black/40 hover:text-black border border-black/10 rounded-full px-3 py-1.5 bg-white">
            <Image className="w-3.5 h-3.5" /> Add Image
          </span>
        </label>
        <Button onClick={handleQuickUpdate} disabled={postingUpdate || !quickUpdate.body.trim()} className="ml-auto bg-[#0a9983] hover:bg-[#0a9983]/80 text-white rounded-full gap-1.5 text-sm">
          <Send className="w-3.5 h-3.5" /> {postingUpdate ? "Posting…" : "Post to Feed"}
        </Button>
        </div>
        </div>
        )}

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
          <div className="flex flex-col sm:flex-row gap-4 items-start">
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
            {org && org.membership_plan !== 'none' && (
              <label className="flex items-center gap-2 cursor-pointer mt-6">
                <input
                  type="checkbox"
                  checked={form.share_to_feed}
                  onChange={(e) => setForm({ ...form, share_to_feed: e.target.checked })}
                  className="w-4 h-4 rounded accent-[#48f1d0]"
                />
                <span className="text-sm font-medium">Share to Community Feed</span>
                <span className="text-xs text-black/40">(shows as a "Dispatch" in the activity feed)</span>
              </label>
            )}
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