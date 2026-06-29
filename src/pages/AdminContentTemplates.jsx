import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  GraduationCap, FileText, CheckCircle2, X, Plus, LayoutTemplate,
  Users, BookOpen, Award, Video, Mic, ClipboardList, Wrench, BarChart3
} from "lucide-react";
import { Button } from "@/components/ui/button";

const TRAINING_TEMPLATES = [
  {
    id: "workshop",
    name: "Interactive Workshop",
    icon: Users,
    color: "bg-[#12ccf7]",
    description: "Hands-on, facilitator-led session with exercises and group discussion.",
    fields: {
      format: "workshop",
      category: "general",
      cost_model: "free",
      duration: "2-3 hours",
      description:
        "LEARNING OBJECTIVES:\n• \n• \n• \n\nTARGET AUDIENCE:\n\nPREREQUISITES:\n\nWHAT TO EXPECT:\n\nMATERIALS NEEDED:\n",
    },
  },
  {
    id: "online_course",
    name: "Online Course",
    icon: BookOpen,
    color: "bg-[#bffa30]",
    description: "Self-paced course with modules, lessons, and assessments.",
    fields: {
      format: "course",
      category: "general",
      cost_model: "free",
      duration: "Self-paced",
      description:
        "COURSE OVERVIEW:\n\nWHO THIS IS FOR:\n\nWHAT YOU'LL LEARN:\n• \n• \n• \n\nMODULES:\n1. \n2. \n3. \n\nPREREQUISITES:\n\nCERTIFICATE:\n",
    },
  },
  {
    id: "certification",
    name: "Certification Program",
    icon: Award,
    color: "bg-[#eb00b0]",
    description: "Rigorous program culminating in a credential or certificate.",
    fields: {
      format: "certification",
      category: "general",
      cost_model: "paid",
      duration: "4-8 weeks",
      description:
        "PROGRAM OVERVIEW:\n\nCERTIFICATION DETAILS:\n\nELIGIBILITY:\n\nCURRICULUM:\nModule 1: \nModule 2: \nModule 3: \n\nASSESSMENT:\n\nCREDENTIAL EARNED:\n",
    },
  },
  {
    id: "webinar",
    name: "Recorded Webinar",
    icon: Video,
    color: "bg-[#48f1d0]",
    description: "On-demand recording of a webinar or panel presentation.",
    fields: {
      format: "webinar",
      category: "general",
      cost_model: "free",
      duration: "60-90 minutes",
      description:
        "WEBINAR SUMMARY:\n\nPANELISTS / PRESENTERS:\n• \n\nKEY TAKEAWAYS:\n• \n• \n\nWHO SHOULD WATCH:\n\nRELATED RESOURCES:\n",
    },
  },
  {
    id: "article",
    name: "Training Article",
    icon: FileText,
    color: "bg-[#144fd9]",
    description: "Written guide, how-to, or deep-dive article.",
    fields: {
      format: "article",
      category: "general",
      cost_model: "free",
      duration: "15-20 min read",
      description:
        "SUMMARY:\n\nKEY POINTS:\n• \n• \n• \n\nSTEP-BY-STEP:\n1. \n2. \n3. \n\nBEST PRACTICES:\n\nFURTHER READING:\n",
    },
  },
];

const RESOURCE_TEMPLATES = [
  {
    id: "training_course",
    name: "Training Course",
    icon: GraduationCap,
    color: "bg-[#12ccf7]",
    description: "A structured training course or learning program from an external provider.",
    fields: {
      type: "training_course",
      cost: "free",
      description:
        "WHAT THIS COURSE COVERS:\n\nSKILL LEVEL:\n\nFORMAT:\n\nWHO IT'S FOR:\n\nWHY WE RECOMMEND IT:\n",
    },
  },
  {
    id: "report_research",
    name: "Research Report",
    icon: BarChart3,
    color: "bg-[#bffa30]",
    description: "A published research report, white paper, or data analysis.",
    fields: {
      type: "report_research",
      cost: "free",
      description:
        "REPORT SUMMARY:\n\nKEY FINDINGS:\n• \n• \n\nMETHODOLOGY:\n\nPUBLISHED BY:\n\nRELEVANCE:\n",
    },
  },
  {
    id: "toolkit_template",
    name: "Toolkit / Template",
    icon: Wrench,
    color: "bg-[#eb00b0]",
    description: "A downloadable toolkit, checklist, or reusable template.",
    fields: {
      type: "toolkit_template",
      cost: "free",
      description:
        "WHAT'S INCLUDED:\n• \n• \n\nHOW TO USE:\n\nBEST FOR:\n\nFORMAT:\n",
    },
  },
  {
    id: "podcast_media",
    name: "Podcast / Media",
    icon: Mic,
    color: "bg-[#48f1d0]",
    description: "A podcast episode, video series, or multimedia resource.",
    fields: {
      type: "podcast_media",
      cost: "free",
      description:
        "EPISODE / SERIES SUMMARY:\n\nGUESTS / HOSTS:\n• \n\nKEY TOPICS:\n• \n• \n\nWHY IT'S WORTH YOUR TIME:\n",
    },
  },
  {
    id: "case_study",
    name: "Case Study",
    icon: ClipboardList,
    color: "bg-[#144fd9]",
    description: "A real-world case study or portfolio example of work done.",
    fields: {
      type: "portfolio_case_study",
      cost: "free",
      description:
        "THE CHALLENGE:\n\nTHE APPROACH:\n\nTHE OUTCOME:\n\nKEY LESSONS:\n• \n• \n\nORGANIZATION:\n",
    },
  },
];

const ISSUE_TAGS = [
  { value: "voting_rights", label: "Voting Rights" },
  { value: "reproductive_freedom", label: "Reproductive Freedom" },
  { value: "climate_action", label: "Climate Action" },
  { value: "racial_justice", label: "Racial Justice" },
  { value: "immigration", label: "Immigration" },
  { value: "labor_workers_rights", label: "Labor & Workers' Rights" },
  { value: "housing", label: "Housing" },
  { value: "healthcare", label: "Healthcare" },
  { value: "lgbtq_rights", label: "LGBTQ+ Rights" },
  { value: "democracy_reform", label: "Democracy Reform" },
  { value: "campaign_finance", label: "Campaign Finance" },
  { value: "criminal_justice", label: "Criminal Justice" },
  { value: "education", label: "Education" },
  { value: "economic_justice", label: "Economic Justice" },
  { value: "gun_violence_prevention", label: "Gun Violence Prevention" },
];

const TRAINING_CATEGORIES = [
  { value: "strategy", label: "Strategy" },
  { value: "tech", label: "Tech" },
  { value: "fundraising", label: "Fundraising" },
  { value: "field", label: "Field & Organizing" },
  { value: "creative", label: "Creative & Media" },
  { value: "hiring", label: "Hiring" },
  { value: "research", label: "Research" },
  { value: "general", label: "General" },
];

const TRAINING_FORMATS = [
  { value: "video", label: "Video" },
  { value: "course", label: "Course" },
  { value: "webinar", label: "Webinar" },
  { value: "workshop", label: "Workshop" },
  { value: "certification", label: "Certification" },
  { value: "article", label: "Article" },
];

const TRAINING_COSTS = [
  { value: "free", label: "Free" },
  { value: "paid", label: "Paid" },
  { value: "scholarship_available", label: "Paid (Scholarships Available)" },
];

const RESOURCE_COSTS = [
  { value: "free", label: "Free" },
  { value: "paid", label: "Paid" },
  { value: "sliding_scale", label: "Sliding Scale" },
];

function Field({ label, children, required }) {
  return (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls = "w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30 bg-white";

export default function AdminContentTemplates() {
  const [tab, setTab] = useState("trainings");
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(null);
  const queryClient = useQueryClient();

  const { data: me } = useQuery({
    queryKey: ["me"],
    queryFn: () => base44.auth.me(),
  });

  const { data: orgs = [] } = useQuery({
    queryKey: ["admin_orgs_for_templates"],
    queryFn: () => base44.entities.Organization.list("-org_name", 500),
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const openTemplate = (template) => {
    setSelectedTemplate(template);
    setForm({
      ...template.fields,
      title: "",
      provider: "",
      url: "",
      submitter_name: me?.full_name || "",
      submitter_email: me?.email || "",
      org_id: "",
      external_url: "",
      thumbnail_url: "",
      issue_tags: [],
    });
    setSuccess(null);
  };

  const closeForm = () => {
    setSelectedTemplate(null);
    setForm({});
    setSuccess(null);
  };

  const handleSaveTraining = async (publish) => {
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        provider: form.provider || "",
        url: form.url || "",
        format: form.format,
        category: form.category,
        cost_model: form.cost_model,
        duration: form.duration || "",
        submitter_name: form.submitter_name || "",
        submitter_email: form.submitter_email || "",
        status: publish ? "published" : "draft",
      };
      await base44.entities.Training.create(payload);
      queryClient.invalidateQueries({ queryKey: ["trainings"] });
      setSuccess(publish ? "Training published!" : "Training saved as draft!");
      setTimeout(() => closeForm(), 1500);
    } catch (err) {
      alert("Error saving: " + (err.message || "Unknown error"));
    }
    setSaving(false);
  };

  const handleSaveResource = async (publish) => {
    if (!form.org_id) {
      alert("Please select an organization.");
      return;
    }
    setSaving(true);
    try {
      const org = orgs.find((o) => o.id === form.org_id);
      const payload = {
        title: form.title,
        type: form.type,
        description: form.description,
        external_url: form.external_url,
        thumbnail_url: form.thumbnail_url || "",
        cost: form.cost,
        issue_tags: form.issue_tags || [],
        org_id: form.org_id,
        org_name: org?.org_name || "",
        org_logo: org?.logo || "",
        published_date: new Date().toISOString().split("T")[0],
        submitter_email: form.submitter_email || "",
        status: publish ? "published" : "draft",
      };
      await base44.entities.Resource.create(payload);
      queryClient.invalidateQueries({ queryKey: ["resources"] });
      setSuccess(publish ? "Resource published!" : "Resource saved as draft!");
      setTimeout(() => closeForm(), 1500);
    } catch (err) {
      alert("Error saving: " + (err.message || "Unknown error"));
    }
    setSaving(false);
  };

  const templates = tab === "trainings" ? TRAINING_TEMPLATES : RESOURCE_TEMPLATES;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 bg-[#12ccf7] rounded-xl flex items-center justify-center">
          <LayoutTemplate className="w-5 h-5 text-black" />
        </div>
        <h1 className="text-2xl font-black uppercase tracking-tight">Content Templates</h1>
      </div>
      <p className="text-black/50 text-sm mb-8">
        Pick a template to quickly draft a training or resource with a consistent, pre-filled structure.
      </p>

      {/* Tabs */}
      <div className="inline-flex gap-1 p-1 bg-black/5 rounded-xl mb-8">
        <button
          onClick={() => setTab("trainings")}
          className={`px-5 py-2 rounded-lg text-sm font-bold transition-colors ${
            tab === "trainings" ? "bg-white text-black shadow-sm" : "text-black/40 hover:text-black/70"
          }`}
        >
          Trainings
        </button>
        <button
          onClick={() => setTab("resources")}
          className={`px-5 py-2 rounded-lg text-sm font-bold transition-colors ${
            tab === "resources" ? "bg-white text-black shadow-sm" : "text-black/40 hover:text-black/70"
          }`}
        >
          Resources
        </button>
      </div>

      {/* Template Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((tpl) => {
          const Icon = tpl.icon;
          return (
            <button
              key={tpl.id}
              onClick={() => openTemplate(tpl)}
              className="group text-left bg-white border border-black/10 rounded-2xl p-6 hover:border-black/30 hover:shadow-lg transition-all"
            >
              <div className={`w-10 h-10 ${tpl.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                <Icon className="w-5 h-5 text-black" />
              </div>
              <h3 className="font-bold text-sm mb-1">{tpl.name}</h3>
              <p className="text-xs text-black/50 leading-relaxed">{tpl.description}</p>
              <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-[#144fd9] opacity-0 group-hover:opacity-100 transition-opacity">
                <Plus className="w-3 h-3" /> Use this template
              </div>
            </button>
          );
        })}
      </div>

      {/* Form Modal */}
      {selectedTemplate && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full my-8 overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-black/5">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 ${selectedTemplate.color} rounded-lg flex items-center justify-center`}>
                  {React.createElement(selectedTemplate.icon, { className: "w-4 h-4 text-black" })}
                </div>
                <div>
                  <h2 className="font-bold text-sm">{selectedTemplate.name}</h2>
                  <p className="text-xs text-black/40">{tab === "trainings" ? "Training Template" : "Resource Template"}</p>
                </div>
              </div>
              <button onClick={closeForm} className="p-1.5 rounded-lg hover:bg-black/5">
                <X className="w-4 h-4 text-black/40" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
              {success ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-14 h-14 bg-[#bffa30] rounded-full flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-7 h-7 text-black" />
                  </div>
                  <p className="font-bold text-sm">{success}</p>
                </div>
              ) : (
                <>
                  <Field label="Title" required>
                    <input
                      autoFocus
                      value={form.title || ""}
                      onChange={(e) => set("title", e.target.value)}
                      placeholder={tab === "trainings" ? "e.g. Digital Organizing 101" : "e.g. Voter Registration Toolkit"}
                      className={inputCls}
                    />
                  </Field>

                  <Field label="Description (pre-filled — edit as needed)" required>
                    <textarea
                      value={form.description || ""}
                      onChange={(e) => set("description", e.target.value)}
                      rows={12}
                      className={`${inputCls} resize-none font-mono text-xs leading-relaxed`}
                    />
                  </Field>

                  <div className="grid sm:grid-cols-2 gap-4">
                    {tab === "trainings" ? (
                      <>
                        <Field label="Provider">
                          <input value={form.provider || ""} onChange={(e) => set("provider", e.target.value)} className={inputCls} />
                        </Field>
                        <Field label="URL">
                          <input type="url" value={form.url || ""} onChange={(e) => set("url", e.target.value)} placeholder="https://" className={inputCls} />
                        </Field>
                        <Field label="Category">
                          <select value={form.category || ""} onChange={(e) => set("category", e.target.value)} className={inputCls}>
                            {TRAINING_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                          </select>
                        </Field>
                        <Field label="Format">
                          <select value={form.format || ""} onChange={(e) => set("format", e.target.value)} className={inputCls}>
                            {TRAINING_FORMATS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                          </select>
                        </Field>
                        <Field label="Cost">
                          <select value={form.cost_model || ""} onChange={(e) => set("cost_model", e.target.value)} className={inputCls}>
                            {TRAINING_COSTS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                          </select>
                        </Field>
                        <Field label="Duration">
                          <input value={form.duration || ""} onChange={(e) => set("duration", e.target.value)} placeholder="e.g. 2 hours" className={inputCls} />
                        </Field>
                      </>
                    ) : (
                      <>
                        <Field label="Organization" required>
                          <select value={form.org_id || ""} onChange={(e) => set("org_id", e.target.value)} className={inputCls}>
                            <option value="">Select organization…</option>
                            {orgs.map((o) => <option key={o.id} value={o.id}>{o.org_name}</option>)}
                          </select>
                        </Field>
                        <Field label="External URL" required>
                          <input type="url" value={form.external_url || ""} onChange={(e) => set("external_url", e.target.value)} placeholder="https://" className={inputCls} />
                        </Field>
                        <Field label="Cost">
                          <select value={form.cost || ""} onChange={(e) => set("cost", e.target.value)} className={inputCls}>
                            {RESOURCE_COSTS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                          </select>
                        </Field>
                        <Field label="Thumbnail URL">
                          <input type="url" value={form.thumbnail_url || ""} onChange={(e) => set("thumbnail_url", e.target.value)} placeholder="https://" className={inputCls} />
                        </Field>
                      </>
                    )}
                  </div>

                  {tab === "resources" && (
                    <Field label="Issue Tags">
                      <div className="flex flex-wrap gap-2">
                        {ISSUE_TAGS.map((tag) => {
                          const active = (form.issue_tags || []).includes(tag.value);
                          return (
                            <button
                              key={tag.value}
                              type="button"
                              onClick={() => {
                                const current = form.issue_tags || [];
                                set("issue_tags", active ? current.filter((t) => t !== tag.value) : [...current, tag.value]);
                              }}
                              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                                active ? "bg-[#12ccf7] text-black border-[#12ccf7]" : "border-black/10 text-black/50 hover:border-black/30"
                              }`}
                            >
                              {tag.label}
                            </button>
                          );
                        })}
                      </div>
                    </Field>
                  )}
                </>
              )}
            </div>

            {/* Modal Footer */}
            {!success && (
              <div className="flex items-center justify-end gap-3 p-6 border-t border-black/5 bg-slate-50">
                <Button variant="outline" onClick={closeForm} className="rounded-full">
                  Cancel
                </Button>
                <Button
                  variant="outline"
                  disabled={saving || !form.title}
                  onClick={() => (tab === "trainings" ? handleSaveTraining(false) : handleSaveResource(false))}
                  className="rounded-full"
                >
                  Save Draft
                </Button>
                <Button
                  disabled={saving || !form.title || (tab === "resources" && !form.org_id)}
                  onClick={() => (tab === "trainings" ? handleSaveTraining(true) : handleSaveResource(true))}
                  className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/80 rounded-full"
                >
                  {saving ? "Saving…" : "Publish"}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}