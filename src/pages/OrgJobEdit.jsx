import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft, Plus, Edit, Trash2, Eye, Save, Lock, X, ImagePlus, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const DEFAULT_FORM = {
  title: "", description: "", job_requirements: "", employment_type: "full_time", location_type: "remote", location_text: "",
  compensation_range: "", salary_range_from: "", salary_range_to: "", pay_type: "salary", how_to_apply: "",
  share_image: "", share_image_alt: "", video_url: "", slug: "", tags: "", status: "draft",
  product_selection: "regular", internal_job_name: "", save_as_template: false, anonymous_posting: false, include_company_profile: true, enable_ai_summary: false,
  use_different_company_name: false, custom_company_name: "", include_logo: true, custom_logo: "", organization_type: "", job_function: "",
  job_duration: "", required_travel: "", minimum_education: "", minimum_experience: "", entry_level: false,
  contact_person: "", contact_email: "", contact_phone: "", contact_extension: "", contact_fax: "",
  allow_online_applications: true, locations: [], application_recipients: []
};

export default function OrgJobEdit() {
  const urlParams = new URLSearchParams(window.location.search);
  const orgId = urlParams.get("org_id");
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(DEFAULT_FORM);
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

  const { data: templates = [] } = useQuery({
    queryKey: ["org-job-templates", orgId],
    queryFn: () => base44.entities.Job.filter({ org_id: orgId, save_as_template: true }),
    enabled: !!orgId,
  });

  const credits = org?.job_post_credits || 0;

  const handleSave = async () => {
    if (!form.title) { toast.error("Title required"); return; }
    if (!form.salary_range_from || !form.salary_range_to) { toast.error("Salary range (From and To) is required."); return; }
    const defaultSlugBase = org?.org_name ? `${org.org_name} ${form.title}` : form.title;
    const slug = form.slug || defaultSlugBase.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const tags = form.tags && typeof form.tags === 'string' ? form.tags.split(",").map((t) => t.trim()).filter(Boolean) : (Array.isArray(form.tags) ? form.tags : []);
    const data = { ...form, org_id: orgId, org_name: org?.org_name, org_logo: org?.logo, slug, tags, share_image: form.share_image || undefined, share_image_alt: form.share_image_alt || undefined, video_url: form.video_url || undefined };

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
    setForm(DEFAULT_FORM);
    queryClient.invalidateQueries({ queryKey: ["org-jobs-edit", orgId] });
    queryClient.invalidateQueries({ queryKey: ["org-for-job", orgId] });
  };

  const handleEdit = (j) => {
    setEditing(j.id);
    setForm({ ...DEFAULT_FORM, ...j, tags: j.tags?.join(", ") || "" });
    setShowForm(true);
  };

  const handleImageUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingImage(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm((f) => ({ ...f, [field]: file_url }));
    setUploadingImage(false);
  };

  const handleDelete = async (id) => { await base44.entities.Job.delete(id); queryClient.invalidateQueries({ queryKey: ["org-jobs-edit", orgId] }); toast.success("Deleted"); };

  const addLocation = () => setForm({ ...form, locations: [...(form.locations||[]), { country: "", city: "", state: "", zip: "" }] });
  const updateLocation = (idx, field, val) => {
    const locs = [...(form.locations||[])];
    locs[idx][field] = val;
    setForm({ ...form, locations: locs });
  };
  const removeLocation = (idx) => setForm({ ...form, locations: form.locations.filter((_, i) => i !== idx) });

  const addRecipient = () => setForm({ ...form, application_recipients: [...(form.application_recipients||[]), { first_name: "", last_name: "", email: "" }] });
  const updateRecipient = (idx, field, val) => {
    const recs = [...(form.application_recipients||[])];
    recs[idx][field] = val;
    setForm({ ...form, application_recipients: recs });
  };
  const removeRecipient = (idx) => setForm({ ...form, application_recipients: form.application_recipients.filter((_, i) => i !== idx) });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link to={createPageUrl("OrgDashboard")} className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-6"><ArrowLeft className="w-4 h-4" /> Back</Link>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Manage Jobs</h1>
        <Button onClick={() => { setShowForm(true); setEditing(null); setForm(DEFAULT_FORM); }} className="bg-black text-white hover:bg-black/80 rounded-full"><Plus className="w-4 h-4 mr-2" /> New Job</Button>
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
        <div className="border border-black/10 rounded-xl p-6 mb-8 space-y-8 bg-white">
          <h2 className="text-xl font-bold border-b pb-2">1. Job Posting Type</h2>
          <div className="space-y-4">
            <Label>Job Posting Product Selection</Label>
            <Select value={form.product_selection} onValueChange={(v) => setForm({ ...form, product_selection: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured Job</SelectItem>
                <SelectItem value="regular">Regular Job Post (30 days)</SelectItem>
                <SelectItem value="job_flash">Job Flash™ Package</SelectItem>
                <SelectItem value="premium_job_flash">Premium Job Flash™ Package</SelectItem>
                <SelectItem value="ultimate_recruitment">Ultimate Recruitment Package</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <h2 className="text-xl font-bold border-b pb-2">2. Template</h2>
          <div className="space-y-4">
            <Label>Select a template to use</Label>
            <div className="flex items-center gap-3">
              <Select onValueChange={(v) => {
                const tpl = templates.find(t => t.id === v);
                if (tpl) {
                  const { id, status, created_date, updated_date, ...rest } = tpl;
                  setForm(prev => ({ ...prev, ...rest, status: "draft" }));
                  toast.success("Template loaded");
                }
              }}>
                <SelectTrigger className="w-[300px]"><SelectValue placeholder="Choose a template..." /></SelectTrigger>
                <SelectContent>
                  {templates.map(t => <SelectItem key={t.id} value={t.id}>{t.internal_job_name || t.title || "Untitled Template"}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <h2 className="text-xl font-bold border-b pb-2">3. Settings (Internal Only)</h2>
          <div className="space-y-4">
            <div><Label>Job Name *</Label><Input value={form.internal_job_name} onChange={e => setForm({...form, internal_job_name: e.target.value})} /></div>
            <div className="flex items-center gap-2"><Checkbox id="save_template" checked={form.save_as_template} onCheckedChange={v => setForm({...form, save_as_template: !!v})} /><Label htmlFor="save_template">Save as Template</Label></div>
            <div className="flex items-center gap-2"><Checkbox id="anon_post" checked={form.anonymous_posting} onCheckedChange={v => setForm({...form, anonymous_posting: !!v})} /><Label htmlFor="anon_post">Anonymous Posting</Label></div>
            <div className="flex items-center gap-2"><Checkbox id="incl_profile" checked={form.include_company_profile} onCheckedChange={v => setForm({...form, include_company_profile: !!v})} /><Label htmlFor="incl_profile">Include Company Profile</Label></div>
            <div className="flex items-center gap-2"><Checkbox id="ai_summary" checked={form.enable_ai_summary} onCheckedChange={v => setForm({...form, enable_ai_summary: !!v})} /><Label htmlFor="ai_summary">Enable AI Job Description Summary & Insights</Label></div>
          </div>

          <h2 className="text-xl font-bold border-b pb-2">4. Job Basics</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-2"><Checkbox id="diff_co" checked={form.use_different_company_name} onCheckedChange={v => setForm({...form, use_different_company_name: !!v})} /><Label htmlFor="diff_co">Use a different company name only for this job?</Label></div>
            {form.use_different_company_name && <div><Label>Custom Company Name</Label><Input value={form.custom_company_name} onChange={e => setForm({...form, custom_company_name: e.target.value})} /></div>}
            
            <div className="flex items-center gap-2"><Checkbox id="incl_logo" checked={form.include_logo} onCheckedChange={v => setForm({...form, include_logo: !!v})} /><Label htmlFor="incl_logo">Include logo</Label></div>
            {form.include_logo && (
              <div>
                <Label>Custom Logo (optional)</Label>
                <div className="mt-1 flex items-center gap-3">
                  {form.custom_logo && <img src={form.custom_logo} alt="Logo preview" className="w-16 h-16 object-contain rounded border" />}
                  <label className="cursor-pointer px-3 py-2 border rounded-lg text-sm hover:bg-black/5">
                    Upload Logo
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, "custom_logo")} disabled={uploadingImage} />
                  </label>
                </div>
              </div>
            )}

            <div><Label>Position Title *</Label><Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Organization Type</Label><Input value={form.organization_type} onChange={e => setForm({...form, organization_type: e.target.value})} /></div>
              <div><Label>Job Function *</Label><Input value={form.job_function} onChange={e => setForm({...form, job_function: e.target.value})} /></div>
            </div>
            <div>
              <Label>Job Type</Label>
              <Select value={form.employment_type} onValueChange={(v) => setForm({ ...form, employment_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="full_time">Full-Time</SelectItem><SelectItem value="part_time">Part-Time</SelectItem><SelectItem value="contract">Contract</SelectItem><SelectItem value="fellowship">Fellowship</SelectItem><SelectItem value="intern">Internship</SelectItem></SelectContent>
              </Select>
            </div>
          </div>

          <h2 className="text-xl font-bold border-b pb-2">5. Job Content</h2>
          <div className="space-y-4">
            <div>
              <Label>Video URL</Label>
              <Input value={form.video_url} onChange={(e) => setForm({ ...form, video_url: e.target.value })} placeholder="YouTube, Vimeo, or TikTok URL" className="mt-1" />
              <p className="text-xs text-black/40 mt-1">Embed a video to talk about the role, the team, and the mission.</p>
            </div>
            <div>
              <Label className="flex items-center gap-2"><ImagePlus className="w-4 h-4" /> Social Share Image {form.product_selection === "featured" && <span className="text-[10px] font-bold bg-[#bffa30] text-black px-2 py-0.5 rounded-full uppercase">Recommended for Featured</span>}</Label>
              <p className="text-xs text-black/40 mt-1 mb-3">This image appears when your job is shared on LinkedIn, Twitter, and other social platforms. Recommended size: 1200×627px.</p>
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
                <p className="text-xs font-bold text-amber-800 flex items-center gap-1.5 mb-2"><Lightbulb className="w-3.5 h-3.5" /> Tips for a great share image</p>
                <ul className="text-xs text-amber-700 space-y-1.5 ml-1">
                  <li>• Think of it like a book cover — it should feel like the role, not explain it.</li>
                  <li>• <strong>Don't use words or text</strong> on the image; the title and description appear alongside it.</li>
                  <li>• Use a high-quality photo or illustration that reflects your mission and team.</li>
                  <li>• Avoid logos alone — people engage more with human faces and authentic imagery.</li>
                  <li>• Keep the center clear; platforms crop edges differently.</li>
                </ul>
              </div>
              {form.share_image && (
                <div className="mb-3 relative">
                  <img src={form.share_image} alt="Share image preview" className="w-full max-w-md rounded-lg border border-black/10" />
                  <Button variant="ghost" size="icon" className="absolute top-2 right-2 bg-white/80 hover:bg-white text-red-500" onClick={() => setForm({ ...form, share_image: "", share_image_alt: "" })}><X className="w-4 h-4" /></Button>
                </div>
              )}
              <div className="flex items-center gap-3">
                <label className="cursor-pointer px-3 py-2 border rounded-lg text-sm hover:bg-black/5 inline-flex items-center gap-2">
                  <ImagePlus className="w-4 h-4" />
                  {uploadingImage ? "Uploading..." : "Upload Share Image"}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, "share_image")} disabled={uploadingImage} />
                </label>
                {form.share_image && (
                  <Button variant="ghost" size="sm" className="text-xs text-black/40" onClick={() => setForm({ ...form, share_image: "" })}>Remove</Button>
                )}
              </div>
              {form.share_image && (
                <div className="mt-3">
                  <Label>Alt text / image description</Label>
                  <Input value={form.share_image_alt} onChange={(e) => setForm({ ...form, share_image_alt: e.target.value })} placeholder="Describe the image for accessibility and screen readers" className="mt-1" />
                </div>
              )}
            </div>
            <div>
              <Label>Job Description *</Label>
              <div className="mt-1 bg-white"><ReactQuill value={form.description} onChange={v => setForm({...form, description: v})} theme="snow" /></div>
            </div>
            <div>
              <Label>Job Requirements</Label>
              <div className="mt-1 bg-white"><ReactQuill value={form.job_requirements} onChange={v => setForm({...form, job_requirements: v})} theme="snow" /></div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <Label>Skills & Tags (comma separated)</Label>
                <Button 
                  type="button" 
                  variant="outline" 
                  size="sm" 
                  className="h-7 text-xs border-purple-200 text-purple-700 hover:bg-purple-50"
                  onClick={async () => {
                    if (!form.title && !form.description) {
                      toast.error("Please enter a title and description first");
                      return;
                    }
                    toast.info("Generating suggestions...");
                    try {
                      const res = await base44.integrations.Core.InvokeLLM({
                        prompt: `Based on this job title: "${form.title}" and description: "${form.description.replace(/<[^>]*>?/gm, '')}", suggest a comma-separated list of 5-8 relevant professional skills or tags. Only output the comma-separated list, nothing else.`
                      });
                      setForm(prev => ({...prev, tags: res}));
                      toast.success("Tags generated!");
                    } catch (e) {
                      toast.error("Failed to generate tags");
                    }
                  }}
                >
                  ✨ Auto-suggest Tags
                </Button>
              </div>
              <Input 
                value={form.tags || ""} 
                onChange={e => setForm({...form, tags: e.target.value})} 
                placeholder="e.g. React, Node.js, Leadership" 
              />
            </div>
          </div>

          <h2 className="text-xl font-bold border-b pb-2">6. Job Details</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Job Duration</Label><Input value={form.job_duration} onChange={e => setForm({...form, job_duration: e.target.value})} /></div>
              <div><Label>Required Travel</Label><Input value={form.required_travel} onChange={e => setForm({...form, required_travel: e.target.value})} /></div>
              <div><Label>Minimum Education</Label><Input value={form.minimum_education} onChange={e => setForm({...form, minimum_education: e.target.value})} /></div>
              <div><Label>Minimum Experience</Label><Input value={form.minimum_experience} onChange={e => setForm({...form, minimum_experience: e.target.value})} /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div><Label>Salary Range From *</Label><Input value={form.salary_range_from} onChange={e => setForm({...form, salary_range_from: e.target.value})} type="number" /></div>
              <div><Label>Salary Range To *</Label><Input value={form.salary_range_to} onChange={e => setForm({...form, salary_range_to: e.target.value})} type="number" /></div>
              <div>
                <Label>Pay Type</Label>
                <Select value={form.pay_type} onValueChange={(v) => setForm({ ...form, pay_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="hourly">Hourly</SelectItem><SelectItem value="salary">Salary</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center gap-2"><Checkbox id="entry_level" checked={form.entry_level} onCheckedChange={v => setForm({...form, entry_level: !!v})} /><Label htmlFor="entry_level">Entry Level</Label></div>
          </div>

          <h2 className="text-xl font-bold border-b pb-2">7. Workplace Type</h2>
          <div className="space-y-4">
            <Label>Workplace Type *</Label>
            <Select value={form.location_type} onValueChange={(v) => setForm({ ...form, location_type: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="remote">Remote</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem><SelectItem value="on_site">On-Site</SelectItem></SelectContent>
            </Select>
          </div>

          <h2 className="text-xl font-bold border-b pb-2">8. Location</h2>
          <div className="space-y-4">
            {(form.locations || []).map((loc, idx) => (
              <div key={idx} className="border p-4 rounded-lg relative">
                <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-red-500" onClick={() => removeLocation(idx)}><X className="w-4 h-4" /></Button>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Country *</Label><Input value={loc.country} onChange={e => updateLocation(idx, "country", e.target.value)} /></div>
                  <div><Label>State *</Label><Input value={loc.state} onChange={e => updateLocation(idx, "state", e.target.value)} /></div>
                  <div><Label>City</Label><Input value={loc.city} onChange={e => updateLocation(idx, "city", e.target.value)} /></div>
                  <div><Label>Zip/Postal Code</Label><Input value={loc.zip} onChange={e => updateLocation(idx, "zip", e.target.value)} /></div>
                </div>
              </div>
            ))}
            <Button variant="outline" onClick={addLocation}><Plus className="w-4 h-4 mr-2" /> Add Location</Button>
          </div>

          <h2 className="text-xl font-bold border-b pb-2">9. Contact Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Contact Person</Label><Input value={form.contact_person} onChange={e => setForm({...form, contact_person: e.target.value})} /></div>
            <div><Label>Email Address</Label><Input value={form.contact_email} onChange={e => setForm({...form, contact_email: e.target.value})} /></div>
            <div><Label>Phone</Label><Input value={form.contact_phone} onChange={e => setForm({...form, contact_phone: e.target.value})} /></div>
            <div><Label>Extension</Label><Input value={form.contact_extension} onChange={e => setForm({...form, contact_extension: e.target.value})} /></div>
            <div><Label>Fax</Label><Input value={form.contact_fax} onChange={e => setForm({...form, contact_fax: e.target.value})} /></div>
            <div><Label>Apply URL</Label><Input value={form.how_to_apply} onChange={e => setForm({...form, how_to_apply: e.target.value})} placeholder="https://..." /></div>
          </div>

          <h2 className="text-xl font-bold border-b pb-2">10. Applications</h2>
          <div className="space-y-4">
            <div className="flex items-center gap-2"><Checkbox id="online_apps" checked={form.allow_online_applications} onCheckedChange={v => setForm({...form, allow_online_applications: !!v})} /><Label htmlFor="online_apps">Allow Online Applications</Label></div>
            <Label>Application Recipients</Label>
            {(form.application_recipients || []).map((rec, idx) => (
              <div key={idx} className="flex gap-2 items-end">
                <div className="flex-1"><Label>First Name</Label><Input value={rec.first_name} onChange={e => updateRecipient(idx, "first_name", e.target.value)} /></div>
                <div className="flex-1"><Label>Last Name</Label><Input value={rec.last_name} onChange={e => updateRecipient(idx, "last_name", e.target.value)} /></div>
                <div className="flex-1"><Label>Email</Label><Input value={rec.email} onChange={e => updateRecipient(idx, "email", e.target.value)} /></div>
                <Button variant="ghost" size="icon" className="text-red-500 mb-0.5" onClick={() => removeRecipient(idx)}><X className="w-4 h-4" /></Button>
              </div>
            ))}
            <Button variant="outline" onClick={addRecipient}><Plus className="w-4 h-4 mr-2" /> Add Recipient</Button>
          </div>

          <h2 className="text-xl font-bold border-b pb-2">11. Actions</h2>
          <div className="space-y-4">
            <div><Label>Status</Label><Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}><SelectTrigger className="mt-1 w-40"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="draft">Draft</SelectItem><SelectItem value="published">Published</SelectItem><SelectItem value="expired">Expired</SelectItem></SelectContent></Select></div>
            <div className="flex gap-2">
              <Button onClick={handleSave} className="bg-black text-white hover:bg-black/80 rounded-full"><Save className="w-4 h-4 mr-2" /> Continue / {editing ? "Update" : "Create"}</Button>
              <Button variant="outline" className="rounded-full" onClick={() => { setShowForm(false); setEditing(null); }}>Cancel</Button>
            </div>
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