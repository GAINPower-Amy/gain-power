import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ArrowLeft, Send, Save } from "lucide-react";
import { toast } from "sonner";
import RubricBuilder, { DEFAULT_RUBRIC_CRITERIA } from "@/components/rfp/RubricBuilder";
import StandardSolicitationPicker from "@/components/rfp/StandardSolicitationPicker";
import AwardTiersEditor from "@/components/rfp/AwardTiersEditor";
import { NEW_RFP_SHARE_CONTACT_DEFAULT } from "@/lib/rfpContact";

const ORG_TYPES = [
  { value: "political_consulting", label: "Political Consulting" },
  { value: "tech_data_vendor", label: "Tech / Data" },
  { value: "creative_media_vendor", label: "Creative / Media" },
  { value: "fundraising_vendor", label: "Fundraising" },
  { value: "field_organizing_vendor", label: "Field / Organizing" },
  { value: "training_coaching", label: "Training / Coaching" },
];

const COMMON_SERVICES = [
  "Digital Ads", "Field Organizing", "Polling", "Data Analytics", "Fundraising",
  "Creative", "Video Production", "Graphic Design", "Web Development",
  "Texting", "Email", "Social Media", "Consulting", "Strategy"
];

export default function RFPCreate() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const editId = urlParams.get("id");

  // Set after a first save, so retrying a failed submit doesn't create a second RFP.
  const [savedId, setSavedId] = useState(editId);
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    budget_range: "",
    timeline: "",
    deadline: "",
    requirements: "",
    contact_name: "",
    contact_email: "",
    organization_name: "",
    share_contact_with_vendors: NEW_RFP_SHARE_CONTACT_DEFAULT,
    target_org_types: [],
    target_services: [],
    standard_solicitation_name: "",
  });
  const [questions, setQuestions] = useState([]);
  const [rubric, setRubric] = useState({
    criteria: DEFAULT_RUBRIC_CRITERIA.map((c) => ({ ...c })),
    template_name: "",
    visibility: "public",
    shortlist: "",
    decline: "",
    award_tiers: [],
  });

  // Adopting a GAIN standard brings its scope scaffold, requirements, common
  // questions and rubric along — so solicitations posted from it stay comparable.
  const applyStandard = (standard) => {
    const scaffold = [
      "Scope of work:",
      ...(standard.scope_prompts || []).map((prompt) => `- ${prompt}: `),
      "",
      "Deliverables:",
      "- ",
    ].join("\n");
    setFormData((prev) => ({
      ...prev,
      description: prev.description?.trim() ? `${prev.description.trim()}\n\n${scaffold}` : scaffold,
      requirements: standard.requirements || prev.requirements,
      target_services: standard.service_tags?.length ? standard.service_tags : prev.target_services,
      standard_solicitation_name: standard.name,
    }));
    setQuestions((standard.questions || []).map((q) => ({ ...q })));
    setRubric((prev) => ({
      ...prev,
      criteria: (standard.rubric_criteria || []).map((c) => ({ ...c })),
      template_name: standard.name,
    }));
    toast.success(`${standard.name} applied — adjust anything specific to your project.`);
  };

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) {
        base44.auth.redirectToLogin();
        return;
      }
      const me = await base44.auth.me();
      setUser(me);
      setFormData((prev) => ({
        ...prev,
        contact_name: me.full_name || "",
        contact_email: me.email || "",
      }));
    })();
  }, []);

  const { data: existingRFP } = useQuery({
    queryKey: ["rfp", editId],
    queryFn: async () => {
      const rfps = await base44.entities.RFP.filter({ id: editId });
      return rfps[0];
    },
    enabled: !!editId && !!user,
  });

  useEffect(() => {
    if (existingRFP) {
      setFormData({
        title: existingRFP.title || "",
        description: existingRFP.description || "",
        budget_range: existingRFP.budget_range || "",
        timeline: existingRFP.timeline || "",
        deadline: existingRFP.deadline ? existingRFP.deadline.split("T")[0] : "",
        requirements: existingRFP.requirements || "",
        contact_name: existingRFP.contact_name || "",
        contact_email: existingRFP.contact_email || "",
        organization_name: existingRFP.organization_name || "",
        // Legacy records with no saved choice show what vendors would actually
        // see, so saving an edit makes the current behaviour explicit.
        share_contact_with_vendors: existingRFP.share_contact_with_vendors !== false,
        target_org_types: existingRFP.target_org_types || [],
        target_services: existingRFP.target_services || [],
        standard_solicitation_name: existingRFP.standard_solicitation_name || "",
      });
      setQuestions(existingRFP.questions || []);
      setRubric({
        criteria: (existingRFP.rubric_criteria || []).map((c) => ({ ...c })),
        template_name: existingRFP.rubric_template_name || "",
        visibility: existingRFP.rubric_visibility || "public",
        shortlist: existingRFP.auto_shortlist_score != null ? String(existingRFP.auto_shortlist_score) : "",
        decline: existingRFP.auto_decline_score != null ? String(existingRFP.auto_decline_score) : "",
        award_tiers: existingRFP.award_tiers || [],
      });
    }
  }, [existingRFP]);

  const saveMutation = useMutation({
    mutationFn: async (submit) => {
      const data = {
        ...formData,
        deadline: formData.deadline ? new Date(formData.deadline).toISOString() : null,
        rubric_criteria: rubric.criteria
          .filter((c) => (c.criterion || "").trim())
          .map((c) => ({
            criterion: c.criterion.trim(),
            description: c.description || "",
            max_points: Number(c.max_points) || 0,
          })),
        questions: questions.filter((q) => (q.question || "").trim()),
        rubric_template_name: rubric.template_name || "",
        rubric_visibility: rubric.visibility,
        auto_shortlist_score: rubric.shortlist === "" ? null : Number(rubric.shortlist),
        auto_decline_score: rubric.decline === "" ? null : Number(rubric.decline),
        award_tiers: (rubric.award_tiers || [])
          .filter((t) => (t.name || "").trim())
          .map((t) => ({
            name: t.name.trim(),
            description: t.description || "",
            max_winners: t.max_winners === "" || t.max_winners == null ? null : Number(t.max_winners),
          })),
      };

      // Status is server-controlled: a saved RFP is a draft until it is submitted,
      // and goes live only when GAIN approves it.
      let id = savedId;
      if (id) {
        await base44.entities.RFP.update(id, data);
      } else {
        id = (await base44.entities.RFP.create(data)).id;
        setSavedId(id);
      }
      if (submit) await base44.functions.invoke("submitRfp", { rfp_id: id, action: "submit" });
    },
    onSuccess: (_, submit) => {
      queryClient.invalidateQueries({ queryKey: ["my-rfps"] });
      toast.success(submit ? "RFP submitted for review. We'll email you when it's approved." : "RFP saved as draft");
      navigate(createPageUrl("RFPPortal"));
    },
    onError: (error) => {
      toast.error(error?.response?.data?.error || error.message || "Could not save this RFP");
    },
  });

  const handleSave = (submit) => {
    if (!formData.title || !formData.description) {
      toast.error("Title and description are required");
      return;
    }
    saveMutation.mutate(submit);
  };

  const toggleOrgType = (value) => {
    setFormData((prev) => ({
      ...prev,
      target_org_types: prev.target_org_types.includes(value)
        ? prev.target_org_types.filter((t) => t !== value)
        : [...prev.target_org_types, value],
    }));
  };

  const toggleService = (value) => {
    setFormData((prev) => ({
      ...prev,
      target_services: prev.target_services.includes(value)
        ? prev.target_services.filter((s) => s !== value)
        : [...prev.target_services, value],
    }));
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <button
          onClick={() => navigate(createPageUrl("RFPPortal"))}
          className="flex items-center gap-2 text-sm text-black/60 hover:text-black mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Portal
        </button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            {editId ? "Edit RFP" : "Create New RFP"}
          </h1>
          <p className="text-black/60 mt-2">
            Describe your project and target the right vendors
          </p>
        </div>

        {existingRFP?.status === "changes_requested" && existingRFP.review_note && (
          <div role="status" className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4">
            <p className="font-semibold text-amber-900">Changes requested by GAIN Power</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-amber-900">{existingRFP.review_note}</p>
          </div>
        )}

        <div className="space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle>Project Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Project Title *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Digital Ad Campaign for 2026 Election"
                />
              </div>

              <div>
                <Label>Description *</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe your project, goals, and what you're looking for..."
                  rows={6}
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Budget Range</Label>
                  <Input
                    value={formData.budget_range}
                    onChange={(e) => setFormData({ ...formData, budget_range: e.target.value })}
                    placeholder="e.g., $50k - $100k"
                  />
                </div>
                <div>
                  <Label>Timeline</Label>
                  <Input
                    value={formData.timeline}
                    onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                    placeholder="e.g., 3 months, Q2 2026"
                  />
                </div>
              </div>

              <div>
                <Label>Proposal Deadline</Label>
                <Input
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                />
              </div>

              <div>
                <Label>Requirements & Qualifications</Label>
                <Textarea
                  value={formData.requirements}
                  onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                  placeholder="Specific requirements, qualifications, or must-haves..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>

          {/* Targeting */}
          <Card>
            <CardHeader>
              <CardTitle>Target Vendors</CardTitle>
              <p className="text-sm text-black/60">
                Select vendor types and services to notify relevant consultants
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="mb-3 block">Vendor Types</Label>
                <div className="grid sm:grid-cols-2 gap-3">
                  {ORG_TYPES.map((type) => (
                    <div key={type.value} className="flex items-center gap-2">
                      <Checkbox
                        checked={formData.target_org_types.includes(type.value)}
                        onCheckedChange={() => toggleOrgType(type.value)}
                      />
                      <label className="text-sm">{type.label}</label>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label className="mb-3 block">Services Needed</Label>
                <div className="grid sm:grid-cols-3 gap-3">
                  {COMMON_SERVICES.map((service) => (
                    <div key={service} className="flex items-center gap-2">
                      <Checkbox
                        checked={formData.target_services.includes(service)}
                        onCheckedChange={() => toggleService(service)}
                      />
                      <label className="text-sm">{service}</label>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* GAIN standard */}
          <StandardSolicitationPicker
            adoptedName={formData.standard_solicitation_name}
            questions={questions}
            onQuestionsChange={setQuestions}
            onAdopt={applyStandard}
          />

          {/* Scoring rubric */}
          <RubricBuilder rubric={rubric} onChange={(patch) => setRubric((prev) => ({ ...prev, ...patch }))} />

          {/* Award tiers (optional) */}
          <Card>
            <CardHeader>
              <CardTitle>Award Tiers</CardTitle>
            </CardHeader>
            <CardContent>
              <AwardTiersEditor
                tiers={rubric.award_tiers || []}
                onChange={(award_tiers) => setRubric((prev) => ({ ...prev, award_tiers }))}
              />
            </CardContent>
          </Card>

          {/* Contact Info */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Organization Name</Label>
                <Input
                  value={formData.organization_name}
                  onChange={(e) => setFormData({ ...formData, organization_name: e.target.value })}
                  placeholder="Your organization or campaign name"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Contact Name</Label>
                  <Input
                    value={formData.contact_name}
                    onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Contact Email</Label>
                  <Input
                    type="email"
                    value={formData.contact_email}
                    onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                  />
                </div>
              </div>

              {/* The poster decides whether vendors may see the details above. */}
              <div className="rounded-lg border border-black/10 bg-slate-50 p-4">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="share_contact_with_vendors"
                    checked={formData.share_contact_with_vendors}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, share_contact_with_vendors: checked === true })
                    }
                    className="mt-0.5"
                  />
                  <div>
                    <label htmlFor="share_contact_with_vendors" className="text-sm font-medium cursor-pointer">
                      Share my name and email with vendors
                    </label>
                    <p className="text-xs text-black/60 mt-1 leading-relaxed">
                      {formData.share_contact_with_vendors
                        ? "Vendors you invite, and vendors who respond, can see these details and message you directly."
                        : "Vendors see your organization name and the project, but not your name or email. They can still submit proposals."}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => handleSave(false)}
              disabled={saveMutation.isPending}
              className="gap-2"
            >
              <Save className="w-4 h-4" />
              Save as Draft
            </Button>
            <Button
              onClick={() => handleSave(true)}
              disabled={saveMutation.isPending}
              className="bg-black text-white hover:bg-black/80 gap-2"
            >
              <Send className="w-4 h-4" />
              Submit for Review
            </Button>
          </div>
          <p className="text-sm text-black/60">
            GAIN Power reviews every RFP before it goes live. Vendors are notified once yours is approved.
          </p>
        </div>
      </div>
    </div>
  );
}