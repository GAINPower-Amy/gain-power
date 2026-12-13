import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft, Plus, Edit, Trash2, Eye, Save, Lock, X, ImagePlus, ArrowRight, ArrowLeft as ArrowLeftIcon, Sparkles, CheckCircle2 } from "lucide-react";
import ShareImageTips from "@/components/shared/ShareImageTips";
import WizardProgress from "@/components/jobs/WizardSteps";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { sanitizeHtml } from "@/lib/sanitizeHtml";
import { tierName } from "@/lib/orgTiers";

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
  const [currentStep, setCurrentStep] = useState(0);
  const [generatingDesc, setGeneratingDesc] = useState(false);
  const TOTAL_STEPS = 7;

  const canAdvance = () => {
    if (currentStep === 1) return form.title && form.job_function;
    if (currentStep === 2) return form.description && form.description.replace(/<[^>]*>/g, "").trim().length > 0;
    if (currentStep === 3) return form.salary_range_from && form.salary_range_to;
    return true;
  };

  const generateJobDescription = async () => {
    if (!form.title) { toast.error("Enter a job title first"); return; }
    setGeneratingDesc(true);
    try {
      const genRes = await base44.functions.invoke("generateJobContent", { mode: "description", title: form.title, employment_type: form.employment_type, job_function: form.job_function, organization_type: form.organization_type });
      const res = genRes?.data?.text;
      setForm(prev => ({ ...prev, description: res }));
      toast.success("Description generated — review and edit as needed");
    } catch (e) {
      toast.error("Failed to generate description");
    }
    setGeneratingDesc(false);
  };

  useEffect(() => { (async () => { const auth = await base44.auth.isAuthenticated(); if (!auth) return base44.auth.redirectToLogin(); setUser(await base44.auth.me()); })(); }, []);

  const { data: org } = useQuery({
    queryKey: ["org-for-job", orgId, user?.id],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMyOrganizations", {});
      const managed = response?.data?.organizations || [];
      return managed.find((item) => item.organization?.id === orgId)?.organization || null;
    },
    enabled: !!orgId && !!user,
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
  const hasJobPostingModule = Array.isArray(org?.modules) && org.modules.includes("job_posting");
  const canPublish = hasJobPostingModule || credits > 0;
  const canBoost = Array.isArray(org?.modules) && org.modules.includes("placement_boost");
  const canDistribute = Array.isArray(org?.modules) && org.modules.includes("distribution_boost");

  const handleSave = async () => {
    if (!form.title) { toast.error("Title required"); return; }
    if (!form.job_function) { toast.error("Job Function is required."); return; }
    if (!form.salary_range_from || !form.salary_range_to) { toast.error("Salary range (From and To) is required."); return; }
    const defaultSlugBase = org?.org_name ? `${org.org_name} ${form.title}` : form.title;
    const slug = form.slug || defaultSlugBase.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const tags = form.tags && typeof form.tags === 'string' ? form.tags.split(",").map((t) => t.trim()).filter(Boolean) : (Array.isArray(form.tags) ? form.tags : []);
    const data = { ...form, org_id: orgId, org_name: org?.org_name, org_logo: org?.logo, slug, tags, share_image: form.share_image || undefined, share_image_alt: form.share_image_alt || undefined, video_url: form.video_url || undefined };
    const desiredStatus = data.status;
    delete data.status;
    // Promotion fields are set only by paid/admin flows; never send them from this form.
    delete data.featured;
    delete data.boosted_until;
    delete data.source;
    delete data.expires_at; // set only by the server (30-day hard stop)

    if (desiredStatus === "published") {
      if (org?.status !== "approved") { toast.error("Your organization profile must be approved and listed in the directory to publish jobs."); return; }
      // Publishing requires the job_posting membership module or a legacy job post credit.
      if (!canPublish) { toast.error("Become a member to post jobs, or post à la carte on the Career Center."); return; }
      if (!editing) {
        data.published_at = new Date().toISOString();
      }
    }

    let savedJob;
    if (editing) {
      savedJob = await base44.entities.Job.update(editing, data);
      toast.success("Updated");
    } else {
      savedJob = await base44.entities.Job.create(data);
      toast.success("Created");
    }
    if (desiredStatus === "published") {
      try {
        await base44.functions.invoke("setJobStatus", { job_id: savedJob.id || editing, status: "published" });
      } catch (e) {
        toast.error("Unable to publish — become a member to post jobs.");
      }
    }
    setShowForm(false); setEditing(null);
    setForm(DEFAULT_FORM);
    setCurrentStep(0);
    queryClient.invalidateQueries({ queryKey: ["org-jobs-edit", orgId] });
    queryClient.invalidateQueries({ queryKey: ["org-for-job", orgId] });
  };

  // Listings hard-stop after 30 days (60 if featured). Renewal is always a manual action.
  const handleRenew = async (j) => {
    try {
      const res = await base44.functions.invoke("setJobStatus", { job_id: j.id, status: "published", renew: true });
      if (res?.data?.error) throw new Error(res.data.error);
      toast.success("Renewed for another 30 days");
      queryClient.invalidateQueries({ queryKey: ["org-jobs-edit", orgId] });
    } catch (e) {
      toast.error("Could not renew — publishing requires the job_posting membership module or a legacy credit.");
    }
  };

  const handleBoost = async (j) => {
    try {
      const res = await base44.functions.invoke("boostJob", { job_id: j.id });
      const d = res?.data || {};
      if (d.ok) {
        toast.success(`Boosted to the top of the job board until ${new Date(d.boosted_until).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`);
        queryClient.invalidateQueries({ queryKey: ["org-jobs-edit", orgId] });
        return;
      }
      const msg = {
        not_entitled: "Placement boost isn't part of your plan.",
        no_credits: "You need a boost credit to boost this job. Buy credits under My Credits.",
        boost_limit: `You can boost up to ${d.limit} jobs at a time.`,
        already_boosted_to_listing_end: "This job is already boosted until its listing ends.",
        listing_ending: "This listing ends too soon to boost.",
        not_live: "Only live jobs can be boosted.",
      }[d.reason];
      toast.error(msg || d.error || "Could not boost this job");
    } catch (e) {
      toast.error("Could not boost this job");
    }
  };

  const handleDistribute = async (j) => {
    try {
      const res = await base44.functions.invoke("requestJobDistribution", { job_id: j.id });
      const d = res?.data || {};
      if (d.ok && d.already_requested) { toast.success(d.status === "posted" ? "This job has already been promoted by our team." : "Already requested — our team will promote it soon."); return; }
      if (d.ok) { toast.success("Requested. Our team will promote this job on Substack and social."); return; }
      const msg = { not_entitled: "Distribution isn't part of your plan.", not_live: "Only live jobs can be promoted." }[d.reason];
      toast.error(msg || d.error || "Could not request distribution");
    } catch (e) {
      toast.error("Could not request distribution");
    }
  };

  const handleEdit = (j) => {
    setEditing(j.id);
    setForm({ ...DEFAULT_FORM, ...j, tags: j.tags?.join(", ") || "" });
    setShowForm(true);
    setCurrentStep(0);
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
        <h1 className="text-2xl font-bold">{editing ? "Edit Job" : "Post a Job"}</h1>
        {!showForm && <Button onClick={() => { setShowForm(true); setEditing(null); setForm(DEFAULT_FORM); setCurrentStep(0); }} className="bg-black text-white hover:bg-black/80 rounded-full"><Plus className="w-4 h-4 mr-2" /> New Job</Button>}
      </div>

      {!showForm && (
        <div className="border border-black/8 rounded-xl p-4 mb-8 flex items-center justify-between gap-3">
          {hasJobPostingModule ? (
            <>
              <span className="text-sm">Job posting: <strong>Unlimited</strong> <span className="text-black/40">— {tierName(org?.membership_plan)} member</span></span>
              <span className="text-xs text-green-600 font-medium">Ready to publish</span>
            </>
          ) : credits > 0 ? (
            <>
              <span className="text-sm">Job Post Credits: <strong>{credits}</strong></span>
              <span className="text-xs text-green-600 font-medium">Ready to publish</span>
            </>
          ) : (
            <>
              <span className="text-sm text-black/60">Become a member to post jobs</span>
              <div className="flex items-center gap-2">
                <Link to="/Pricing"><Button variant="outline" size="sm" className="rounded-full">View Plans</Button></Link>
                <Link to="/post-a-job"><Button variant="outline" size="sm" className="rounded-full">Post à la carte — $149</Button></Link>
              </div>
            </>
          )}
        </div>
      )}

      {showForm && (
        <div className="border border-black/10 rounded-xl p-6 mb-8 bg-white">
          <WizardProgress currentStep={currentStep} totalSteps={TOTAL_STEPS} />

          <div className="space-y-8">
            {/* ─── Step 0: Product & Template ─── */}
            {currentStep === 0 && (
              <div className="space-y-8">
                <div className="space-y-4">
                  <h2 className="text-xl font-bold border-b pb-2">Job Posting Type</h2>
                  <Label>Job Posting Product Selection</Label>
                  <Select value={form.product_selection} onValueChange={(v) => setForm({ ...form, product_selection: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="regular">Regular Job Post (30 days)</SelectItem>
                      <SelectItem value="featured">Featured Job (30 days, priority placement)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-black/40">
                    {form.product_selection === "featured"
                      ? "Featured jobs get priority placement, newsletter promotion, and social sharing for 30 days."
                      : "Standard 30-day listing with Google syndication. Members post unlimited."}
                  </p>
                </div>

                {templates.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="text-xl font-bold border-b pb-2">Start from a Template</h2>
                    <Label>Select a previously saved template</Label>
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
                )}

                <div className="space-y-4">
                  <h2 className="text-xl font-bold border-b pb-2">Internal Settings</h2>
                  <div><Label>Job Name (internal)</Label><Input value={form.internal_job_name} onChange={e => setForm({...form, internal_job_name: e.target.value})} placeholder="e.g. Q3 Field Organizer Search" /></div>
                  <div className="flex items-center gap-2"><Checkbox id="save_template" checked={form.save_as_template} onCheckedChange={v => setForm({...form, save_as_template: !!v})} /><Label htmlFor="save_template">Save as Template</Label></div>
                  <div className="flex items-center gap-2"><Checkbox id="anon_post" checked={form.anonymous_posting} onCheckedChange={v => setForm({...form, anonymous_posting: !!v})} /><Label htmlFor="anon_post">Anonymous Posting</Label></div>
                  <div className="flex items-center gap-2"><Checkbox id="incl_profile" checked={form.include_company_profile} onCheckedChange={v => setForm({...form, include_company_profile: !!v})} /><Label htmlFor="incl_profile">Include Company Profile</Label></div>
                  <div className="flex items-center gap-2"><Checkbox id="ai_summary" checked={form.enable_ai_summary} onCheckedChange={v => setForm({...form, enable_ai_summary: !!v})} /><Label htmlFor="ai_summary">Enable AI Job Description Summary & Insights</Label></div>
                </div>
              </div>
            )}

            {/* ─── Step 1: Job Basics ─── */}
            {currentStep === 1 && (
              <div className="space-y-8">
                <h2 className="text-xl font-bold border-b pb-2">Job Basics</h2>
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

                  <div>
                    <Label>Position Title *</Label>
                    <Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g. Field Organizer" className="text-lg font-medium" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label>Organization Type</Label><Input value={form.organization_type} onChange={e => setForm({...form, organization_type: e.target.value})} placeholder="e.g. Nonprofit, Campaign" /></div>
                    <div>
                      <Label>Job Function *</Label>
                      <Select value={form.job_function} onValueChange={(v) => setForm({ ...form, job_function: v })}>
                        <SelectTrigger><SelectValue placeholder="Select function" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="organizing">Organizing</SelectItem>
                          <SelectItem value="communications">Communications</SelectItem>
                          <SelectItem value="fundraising">Fundraising</SelectItem>
                          <SelectItem value="digital">Digital / Tech</SelectItem>
                          <SelectItem value="field">Field Operations</SelectItem>
                          <SelectItem value="data">Data & Analytics</SelectItem>
                          <SelectItem value="finance">Finance & Admin</SelectItem>
                          <SelectItem value="legal">Legal & Compliance</SelectItem>
                          <SelectItem value="leadership">Leadership</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label>Job Type</Label>
                    <Select value={form.employment_type} onValueChange={(v) => setForm({ ...form, employment_type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="full_time">Full-Time</SelectItem><SelectItem value="part_time">Part-Time</SelectItem><SelectItem value="contract">Contract</SelectItem><SelectItem value="fellowship">Fellowship</SelectItem><SelectItem value="intern">Internship</SelectItem></SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {/* ─── Step 2: Description & Content ─── */}
            {currentStep === 2 && (
              <div className="space-y-8">
                <h2 className="text-xl font-bold border-b pb-2">Job Description</h2>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <Label>Job Description *</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs border-purple-200 text-purple-700 hover:bg-purple-50"
                        onClick={generateJobDescription}
                        disabled={generatingDesc}
                      >
                        {generatingDesc ? <><Sparkles className="w-3 h-3 mr-1 animate-pulse" /> Generating...</> : <><Sparkles className="w-3 h-3 mr-1" /> Generate with AI</>}
                      </Button>
                    </div>
                    <div className="mt-1 bg-white"><ReactQuill value={form.description} onChange={v => setForm({...form, description: v})} theme="snow" /></div>
                  </div>
                  <div>
                    <Label>Job Requirements</Label>
                    <div className="mt-1 bg-white"><ReactQuill value={form.job_requirements} onChange={v => setForm({...form, job_requirements: v})} theme="snow" /></div>
                  </div>
                  <div>
                    <Label>Video URL</Label>
                    <Input value={form.video_url} onChange={(e) => setForm({ ...form, video_url: e.target.value })} placeholder="YouTube, Vimeo, or TikTok URL" className="mt-1" />
                    <p className="text-xs text-black/40 mt-1">Embed a video to talk about the role, the team, and the mission.</p>
                  </div>
                  <div>
                    <Label className="flex items-center gap-2"><ImagePlus className="w-4 h-4" /> Social Share Image {form.product_selection === "featured" && <span className="text-[10px] font-bold bg-[#bffa30] text-black px-2 py-0.5 rounded-full uppercase">Recommended for Featured</span>}</Label>
                    <p className="text-xs text-black/40 mt-1 mb-3">This image appears when your job is shared on LinkedIn, Twitter, and other platforms. Recommended size: 1200×627px.</p>
                    <ShareImageTips variant="share" />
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
                    </div>
                    {form.share_image && (
                      <div className="mt-3">
                        <Label>Alt text / image description</Label>
                        <Input value={form.share_image_alt} onChange={(e) => setForm({ ...form, share_image_alt: e.target.value })} placeholder="Describe the image for accessibility" className="mt-1" />
                      </div>
                    )}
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
                          if (!form.title && !form.description) { toast.error("Please enter a title and description first"); return; }
                          toast.info("Generating suggestions...");
                          try {
                            const tagRes = await base44.functions.invoke("generateJobContent", { mode: "tags", title: form.title, description: form.description });
                            const res = tagRes?.data?.text;
                            setForm(prev => ({...prev, tags: res}));
                            toast.success("Tags generated!");
                          } catch (e) { toast.error("Failed to generate tags"); }
                        }}
                      >
                        <Sparkles className="w-3 h-3 mr-1" /> Auto-suggest Tags
                      </Button>
                    </div>
                    <Input value={form.tags || ""} onChange={e => setForm({...form, tags: e.target.value})} placeholder="e.g. React, Node.js, Leadership" />
                  </div>
                </div>
              </div>
            )}

            {/* ─── Step 3: Compensation & Details ─── */}
            {currentStep === 3 && (
              <div className="space-y-8">
                <h2 className="text-xl font-bold border-b pb-2">Compensation & Details</h2>
                <div className="space-y-4">
                  <div className="bg-[#bffa30]/10 border border-[#bffa30]/30 rounded-lg p-3 text-xs text-black/60">
                    💡 Salary transparency builds trust with candidates and is required to publish.
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div><Label>Salary Range From *</Label><Input value={form.salary_range_from} onChange={e => setForm({...form, salary_range_from: e.target.value})} type="number" placeholder="50000" /></div>
                    <div><Label>Salary Range To *</Label><Input value={form.salary_range_to} onChange={e => setForm({...form, salary_range_to: e.target.value})} type="number" placeholder="75000" /></div>
                    <div>
                      <Label>Pay Type</Label>
                      <Select value={form.pay_type} onValueChange={(v) => setForm({ ...form, pay_type: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent><SelectItem value="hourly">Hourly</SelectItem><SelectItem value="salary">Salary</SelectItem></SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label>Job Duration</Label><Input value={form.job_duration} onChange={e => setForm({...form, job_duration: e.target.value})} placeholder="e.g. Through Nov 2026" /></div>
                    <div><Label>Required Travel</Label><Input value={form.required_travel} onChange={e => setForm({...form, required_travel: e.target.value})} placeholder="e.g. Up to 25%" /></div>
                    <div><Label>Minimum Education</Label><Input value={form.minimum_education} onChange={e => setForm({...form, minimum_education: e.target.value})} placeholder="e.g. Bachelor's" /></div>
                    <div><Label>Minimum Experience</Label><Input value={form.minimum_experience} onChange={e => setForm({...form, minimum_experience: e.target.value})} placeholder="e.g. 2+ years" /></div>
                  </div>
                  <div className="flex items-center gap-2"><Checkbox id="entry_level" checked={form.entry_level} onCheckedChange={v => setForm({...form, entry_level: !!v})} /><Label htmlFor="entry_level">Entry Level — welcoming candidates new to the field</Label></div>
                </div>
              </div>
            )}

            {/* ─── Step 4: Location ─── */}
            {currentStep === 4 && (
              <div className="space-y-8">
                <h2 className="text-xl font-bold border-b pb-2">Location & Workplace</h2>
                <div className="space-y-4">
                  <div>
                    <Label>Workplace Type *</Label>
                    <Select value={form.location_type} onValueChange={(v) => setForm({ ...form, location_type: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent><SelectItem value="remote">Remote</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem><SelectItem value="on_site">On-Site</SelectItem></SelectContent>
                    </Select>
                  </div>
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
              </div>
            )}

            {/* ─── Step 5: Contact & Applications ─── */}
            {currentStep === 5 && (
              <div className="space-y-8">
                <h2 className="text-xl font-bold border-b pb-2">Contact & Applications</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div><Label>Contact Person</Label><Input value={form.contact_person} onChange={e => setForm({...form, contact_person: e.target.value})} /></div>
                    <div><Label>Email Address</Label><Input value={form.contact_email} onChange={e => setForm({...form, contact_email: e.target.value})} /></div>
                    <div><Label>Phone</Label><Input value={form.contact_phone} onChange={e => setForm({...form, contact_phone: e.target.value})} /></div>
                    <div><Label>Extension</Label><Input value={form.contact_extension} onChange={e => setForm({...form, contact_extension: e.target.value})} /></div>
                    <div><Label>Fax</Label><Input value={form.contact_fax} onChange={e => setForm({...form, contact_fax: e.target.value})} /></div>
                    <div><Label>Apply URL</Label><Input value={form.how_to_apply} onChange={e => setForm({...form, how_to_apply: e.target.value})} placeholder="https://..." /></div>
                  </div>
                  <div className="flex items-center gap-2 pt-2"><Checkbox id="online_apps" checked={form.allow_online_applications} onCheckedChange={v => setForm({...form, allow_online_applications: !!v})} /><Label htmlFor="online_apps">Allow Online Applications</Label></div>
                  <div>
                    <Label>Application Recipients</Label>
                    <p className="text-xs text-black/40 mb-2">Add team members who should receive application notifications.</p>
                    {(form.application_recipients || []).map((rec, idx) => (
                      <div key={idx} className="flex gap-2 items-end mb-2">
                        <div className="flex-1"><Input value={rec.first_name} onChange={e => updateRecipient(idx, "first_name", e.target.value)} placeholder="First Name" /></div>
                        <div className="flex-1"><Input value={rec.last_name} onChange={e => updateRecipient(idx, "last_name", e.target.value)} placeholder="Last Name" /></div>
                        <div className="flex-1"><Input value={rec.email} onChange={e => updateRecipient(idx, "email", e.target.value)} placeholder="Email" /></div>
                        <Button variant="ghost" size="icon" className="text-red-500 mb-0.5" onClick={() => removeRecipient(idx)}><X className="w-4 h-4" /></Button>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={addRecipient}><Plus className="w-4 h-4 mr-2" /> Add Recipient</Button>
                  </div>
                </div>
              </div>
            )}

            {/* ─── Step 6: Review & Publish ─── */}
            {currentStep === 6 && (
              <div className="space-y-8">
                <h2 className="text-xl font-bold border-b pb-2">Review & Publish</h2>
                <div className="space-y-6">
                  {/* Summary card */}
                  <div className="bg-black/[0.02] border border-black/10 rounded-xl p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold">{form.title || "Untitled Position"}</h3>
                      {form.product_selection === "featured" && <Badge className="bg-[#bffa30] text-black">Featured</Badge>}
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-black/60">
                      {form.job_function && <span>📋 {form.job_function}</span>}
                      {form.employment_type && <span>💼 {form.employment_type.replace('_', ' ')}</span>}
                      {form.location_type && <span>📍 {form.location_type.replace('_', ' ')}</span>}
                      {form.pay_type && form.salary_range_from && <span>💰 ${Number(form.salary_range_from).toLocaleString()}–${Number(form.salary_range_to).toLocaleString()}/{form.pay_type === 'hourly' ? 'hr' : 'yr'}</span>}
                    </div>
                    {form.description && (
                      <div className="pt-2 border-t border-black/10">
                        <p className="text-xs font-semibold text-black/40 uppercase mb-1">Description Preview</p>
                        <div className="text-sm text-black/70 line-clamp-3" dangerouslySetInnerHTML={{ __html: sanitizeHtml(form.description).slice(0, 300) }} />
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-black/10 text-sm">
                      <div><span className="text-black/40">Entry level:</span> <span className="font-medium">{form.entry_level ? "Yes" : "No"}</span></div>
                      <div><span className="text-black/40">Online applications:</span> <span className="font-medium">{form.allow_online_applications ? "Yes" : "No"}</span></div>
                      {form.contact_email && <div><span className="text-black/40">Contact:</span> <span className="font-medium">{form.contact_email}</span></div>}
                      {form.how_to_apply && <div><span className="text-black/40">Apply URL:</span> <span className="font-medium truncate">{form.how_to_apply}</span></div>}
                    </div>
                  </div>

                  {/* Membership check */}
                  {!canPublish && (
                    <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-5 py-4">
                      <Lock className="w-5 h-5 text-amber-600 shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-amber-800">Become a member to publish jobs</p>
                        <p className="text-xs text-amber-700 mt-0.5">Save as draft and start a membership, or post à la carte on the Career Center.</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Link to="/Pricing"><Button size="sm" variant="outline">View Plans</Button></Link>
                        <Link to="/post-a-job"><Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white">Post $149</Button></Link>
                      </div>
                    </div>
                  )}

                  {/* Status selector */}
                  <div>
                    <Label>Publish Status</Label>
                    <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                      <SelectTrigger className="mt-1 w-48"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft">Save as Draft</SelectItem>
                        <SelectItem value="published" disabled={!canPublish}>Publish Now {!canPublish ? "(member required)" : ""}</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-black/40 mt-1">
                      {form.status === "published" ? "✅ Your job will go live immediately." : "📌 You can publish later from your dashboard."}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-black/10">
            <Button
              variant="outline"
              onClick={() => {
                if (currentStep === 0) { setShowForm(false); setEditing(null); setForm(DEFAULT_FORM); }
                else setCurrentStep(s => s - 1);
              }}
              className="rounded-full"
            >
              <ArrowLeftIcon className="w-4 h-4 mr-2" />
              {currentStep === 0 ? "Cancel" : "Back"}
            </Button>

            {currentStep < TOTAL_STEPS - 1 ? (
              <Button
                onClick={() => setCurrentStep(s => s + 1)}
                disabled={!canAdvance()}
                className="bg-black text-white hover:bg-black/80 rounded-full"
              >
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleSave}
                className="bg-black text-white hover:bg-black/80 rounded-full"
              >
                <Save className="w-4 h-4 mr-2" />
                {editing ? "Update Job" : form.status === "published" ? "Publish Job" : "Save Draft"}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Existing Jobs List */}
      {!showForm && (
        <div className="space-y-3">
          {jobs.map((j) => (
            <div key={j.id} className="border border-black/8 rounded-xl p-4 flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{j.title}</p>
                <Badge className={`text-[10px] mt-1 ${j.status === "published" ? "bg-green-50 text-green-700" : "bg-black/5 text-black/50"}`}>{j.status}</Badge>
                {j.expires_at && j.source !== "career_center" && (j.status === "published" || j.status === "expired") && (
                  <span className="ml-2 text-[11px] text-black/50">
                    {new Date(j.expires_at) > new Date() ? `Ends ${new Date(j.expires_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}` : "Ended — renew to relist"}
                  </span>
                )}
                {j.boosted_until && new Date(j.boosted_until) > new Date() && (
                  <span className="ml-2 text-[11px] text-amber-700">Boosted until {new Date(j.boosted_until).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                )}
              </div>
              {canDistribute && j.status === "published" && (
                <Button variant="outline" size="sm" className="rounded-full" onClick={() => handleDistribute(j)}>Promote</Button>
              )}
              {j.status === "published" && (
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full"
                  onClick={() => handleBoost(j)}
                  title={canBoost ? "Included in your plan" : "Uses 1 boost credit"}
                >
                  {j.boosted_until && new Date(j.boosted_until) > new Date() ? "Extend boost" : "Boost"}
                </Button>
              )}
              {(j.status === "published" || j.status === "expired") && j.source !== "career_center" && !String(j.external_id || "").startsWith("ats:") && (
                <Button variant="outline" size="sm" className="rounded-full" onClick={() => handleRenew(j)}>Renew</Button>
              )}
              <Button variant="ghost" size="sm" onClick={() => handleEdit(j)}><Edit className="w-4 h-4" /></Button>
              <Link to={createPageUrl("JobDetail") + `?id=${j.id}`}><Button variant="ghost" size="icon"><Eye className="w-4 h-4" /></Button></Link>
              <Button variant="ghost" size="icon" onClick={() => handleDelete(j.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
            </div>
          ))}
          {jobs.length === 0 && (
            <div className="text-center py-16 border border-dashed border-black/15 rounded-2xl">
              <CheckCircle2 className="w-10 h-10 text-black/15 mx-auto mb-3" />
              <p className="text-black/40 mb-4">No jobs posted yet</p>
              <Button onClick={() => { setShowForm(true); setEditing(null); setForm(DEFAULT_FORM); setCurrentStep(0); }} className="bg-black text-white hover:bg-black/80 rounded-full"><Plus className="w-4 h-4 mr-2" /> Post Your First Job</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}