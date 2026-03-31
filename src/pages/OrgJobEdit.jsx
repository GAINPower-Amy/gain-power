import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft, Plus, Edit, Trash2, Eye, Save, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function OrgJobEdit() {
  const urlParams = new URLSearchParams(window.location.search);
  const orgId = urlParams.get("org_id");
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", employment_type: "full_time", location_type: "remote", location_text: "", compensation_range: "", how_to_apply: "", share_image: "", share_image_alt: "", slug: "", tags: "", status: "draft" });
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => { (async () => { const auth = await base44.auth.isAuthenticated(); if (!auth) return base44.auth.redirectToLogin(); setUser(await base44.auth.me()); })(); }, []);

  const { data: org } = useQuery({
    queryKey: ["org-for-job", orgId],
    queryFn: async () => { const r = await base44.entities.Organization.filter({ id: orgId }); return r[0]; },
    enabled: !!orgId,
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["org-jobs-edit", orgId],
    queryFn: () => base44.entities.Job.filter({ org_id: orgId }, "-created_date"),
    enabled: !!orgId,
  });

  const credits = org?.job_post_credits || 0;

  const handleSave = async () => {
    if (!form.title) { toast.error("Title required"); return; }
    const defaultSlugBase = org?.org_name ? `${org.org_name} ${form.title}` : form.title;
    const slug = form.slug || defaultSlugBase.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const tags = form.tags ? form.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];
    const data = { ...form, org_id: orgId, org_name: org?.org_name, org_logo: org?.logo, slug, tags, share_image: form.share_image || undefined, share_image_alt: form.share_image_alt || undefined };

    if (form.status === "published") {
      if (org?.status !== "approved") { toast.error("Your organization profile must be approved and listed in the directory to publish jobs."); return; }
    }

    if (form.status === "published" && !editing) {
      if (credits <= 0) { toast.error("No job post credits. Purchase a job post first."); return; }
      data.published_at = new Date().toISOString();
      data.expires_at = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    }

    if (editing) {
      await base44.entities.Job.update(editing, data);
      toast.success("Updated");
    } else {
      await base44.entities.Job.create(data);
      if (form.status === "published") {
        await base44.entities.Organization.update(orgId, { job_post_credits: credits - 1 });
      }
      toast.success("Created");
    }
    setShowForm(false); setEditing(null);
    setForm({ title: "", description: "", employment_type: "full_time", location_type: "remote", location_text: "", compensation_range: "", how_to_apply: "", share_image: "", share_image_alt: "", slug: "", tags: "", status: "draft" });
    queryClient.invalidateQueries({ queryKey: ["org-jobs-edit", orgId] });
    queryClient.invalidateQueries({ queryKey: ["org-for-job", orgId] });
  };

  const handleEdit = (j) => {
    setEditing(j.id);
    setForm({ title: j.title, description: j.description || "", employment_type: j.employment_type || "full_time", location_type: j.location_type || "remote", location_text: j.location_text || "", compensation_range: j.compensation_range || "", how_to_apply: j.how_to_apply || "", share_image: j.share_image || "", share_image_alt: j.share_image_alt || "", slug: j.slug || "", tags: j.tags?.join(", ") || "", status: j.status || "draft" });
    setShowForm(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingImage(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm((f) => ({ ...f, share_image: file_url }));
    setUploadingImage(false);
  };

  const handleDelete = async (id) => { await base44.entities.Job.delete(id); queryClient.invalidateQueries({ queryKey: ["org-jobs-edit", orgId] }); toast.success("Deleted"); };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <Link to={createPageUrl("OrgDashboard")} className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-6"><ArrowLeft className="w-4 h-4" /> Back</Link>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Manage Jobs</h1>
        <Button onClick={() => { setShowForm(true); setEditing(null); setForm({ title: "", description: "", employment_type: "full_time", location_type: "remote", location_text: "", compensation_range: "", how_to_apply: "", share_image: "", slug: "", tags: "", status: "draft" }); }} className="bg-black text-white hover:bg-black/80 rounded-full"><Plus className="w-4 h-4 mr-2" /> New Job</Button>
      </div>

      <div className="border border-black/8 rounded-xl p-4 mb-8 flex items-center justify-between">
        <span className="text-sm">Job Post Credits: <strong>{credits}</strong></span>
        {credits === 0 && (
          <div className="flex items-center gap-2 text-sm text-black/50">
            <Lock className="w-4 h-4" /> Purchase credits to publish jobs
          </div>
        )}
      </div>

      {showForm && (
        <div className="border border-black/10 rounded-xl p-5 mb-8 space-y-4">
          <div><Label>Title *</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1 rounded-lg" /></div>
          <div>
            <Label>Custom URL Slug</Label>
            <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} placeholder={form.title ? (org?.org_name ? `${org.org_name} ${form.title}` : form.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : "auto-generated-from-title"} className="mt-1 rounded-lg font-mono text-sm" />
            <p className="text-xs text-black/40 mt-1">Leave blank to auto-generate from company name and title.</p>
          </div>
          <div><Label>Description (Markdown)</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={6} className="mt-1 rounded-lg" /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Employment Type</Label><Select value={form.employment_type} onValueChange={(v) => setForm({ ...form, employment_type: v })}><SelectTrigger className="mt-1 rounded-lg"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="full_time">Full-Time</SelectItem><SelectItem value="part_time">Part-Time</SelectItem><SelectItem value="contract">Contract</SelectItem><SelectItem value="fellowship">Fellowship</SelectItem><SelectItem value="intern">Internship</SelectItem></SelectContent></Select></div>
            <div><Label>Location Type</Label><Select value={form.location_type} onValueChange={(v) => setForm({ ...form, location_type: v })}><SelectTrigger className="mt-1 rounded-lg"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="remote">Remote</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem><SelectItem value="on_site">On-Site</SelectItem></SelectContent></Select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Location</Label><Input value={form.location_text} onChange={(e) => setForm({ ...form, location_text: e.target.value })} className="mt-1 rounded-lg" /></div>
            <div><Label>Compensation Range</Label><Input value={form.compensation_range} onChange={(e) => setForm({ ...form, compensation_range: e.target.value })} placeholder="e.g. $60k-$80k" className="mt-1 rounded-lg" /></div>
          </div>
          <div><Label>How to Apply (URL or email)</Label><Input value={form.how_to_apply} onChange={(e) => setForm({ ...form, how_to_apply: e.target.value })} className="mt-1 rounded-lg" /></div>
          <div>
            <Label>Social Share Image <span className="text-black/30 font-normal">(for LinkedIn, Twitter previews — recommended 1200×627px)</span></Label>
            <div className="mt-1 flex items-center gap-3">
              {form.share_image && <img src={form.share_image} alt="Share preview" className="w-32 h-16 object-cover rounded-lg border border-black/10" />}
              <label className="cursor-pointer px-3 py-2 border border-black/10 rounded-lg text-sm hover:bg-black/5 transition-colors">
                {uploadingImage ? "Uploading..." : form.share_image ? "Replace Image" : "Upload Image"}
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploadingImage} />
              </label>
              {form.share_image && <button onClick={() => setForm((f) => ({ ...f, share_image: "", share_image_alt: "" }))} className="text-xs text-red-500 hover:text-red-700">Remove</button>}
            </div>
          </div>
          {form.share_image && (
            <div>
              <Label>Social Share Image Alt Text</Label>
              <Input value={form.share_image_alt || ""} onChange={(e) => setForm({ ...form, share_image_alt: e.target.value })} placeholder="Describe the image for screen readers" className="mt-1 rounded-lg" />
            </div>
          )}
          <div><Label>Tags (comma-separated)</Label><Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="mt-1 rounded-lg" /></div>
          <div><Label>Status</Label><Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}><SelectTrigger className="mt-1 w-40 rounded-lg"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="draft">Draft</SelectItem><SelectItem value="published">Published</SelectItem><SelectItem value="expired">Expired</SelectItem></SelectContent></Select></div>
          <div className="flex gap-2">
            <Button onClick={handleSave} className="bg-black text-white hover:bg-black/80 rounded-full"><Save className="w-4 h-4 mr-2" /> {editing ? "Update" : "Create"}</Button>
            <Button variant="outline" className="rounded-full" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {jobs.map((j) => (
          <div key={j.id} className="border border-black/8 rounded-xl p-4 flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">{j.title}</p>
              <Badge className={`text-[10px] mt-1 ${j.status === "published" ? "bg-green-50 text-green-700" : "bg-black/5 text-black/50"}`}>{j.status}</Badge>
            </div>
            <Button variant="ghost" size="sm" onClick={() => handleEdit(j)}><Edit className="w-4 h-4" /></Button>
            <Link to={createPageUrl("JobDetail") + `?id=${j.id}`}><Button variant="ghost" size="icon"><Eye className="w-4 h-4" /></Button></Link>
            <Button variant="ghost" size="icon" onClick={() => handleDelete(j.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
          </div>
        ))}
        {jobs.length === 0 && <p className="text-center py-12 text-black/30">No jobs yet.</p>}
      </div>
    </div>
  );
}