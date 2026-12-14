import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { loadOrgForEditor } from "@/lib/orgLoad";
import { createPageUrl } from "../utils";
import { ArrowLeft, BriefcaseBusiness, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const EMPTY = {
  culture_summary: "",
  employee_value_proposition: "",
  workplace_model: "",
  workplace_details: "",
  benefits_summary: "",
  professional_development: "",
  hiring_process: "",
  internships_fellowships_summary: "",
  culture_video_url: "",
  careers_page_url: "",
  team_story: "",
  values_in_practice: "",
  union_status: "unknown",
  hiring_contact_email: "",
  actively_recruiting: false,
  open_to_general_interest: false,
  status: "draft",
};

export default function EmployerBrandEdit() {
  const params = new URLSearchParams(window.location.search);
  const orgId = params.get("org_id");
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [user, setUser] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      setUser(await base44.auth.me());
    })();
  }, []);

  const { data: orgAccess, isLoading: membershipLoading } = useQuery({
    queryKey: ["employer-brand-access", orgId, user?.id],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMyOrgAccess", { org_id: orgId });
      return response?.data?.access || null;
    },
    enabled: !!orgId && !!user,
  });
  const membership = orgAccess?.membership || null;
  const canEditOrg = !!orgAccess?.can_edit;

  const { data: org } = useQuery({
    queryKey: ["employer-brand-org", orgId],
    queryFn: () => loadOrgForEditor(orgId),
    enabled: !!orgId && !!canEditOrg,
  });

  const { data: profiles = [], isLoading } = useQuery({
    queryKey: ["employer-brand-edit", orgId],
    queryFn: () => base44.entities.EmployerBrandProfile.filter({ org_id: orgId }, "-updated_date", 1),
    enabled: !!orgId && !!canEditOrg,
  });
  const existing = profiles[0];

  useEffect(() => {
    if (existing) setForm({ ...EMPTY, ...existing });
  }, [existing?.id]);

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSave = async (publish = false) => {
    if (!orgId || !canEditOrg) return;
    setSaving(true);
    try {
      const data = {
        org_id: orgId,
        culture_summary: form.culture_summary.trim(),
        employee_value_proposition: form.employee_value_proposition.trim(),
        workplace_model: form.workplace_model || undefined,
        workplace_details: form.workplace_details.trim(),
        benefits_summary: form.benefits_summary.trim(),
        professional_development: form.professional_development.trim(),
        hiring_process: form.hiring_process.trim(),
        internships_fellowships_summary: form.internships_fellowships_summary.trim(),
        culture_video_url: form.culture_video_url.trim(),
        careers_page_url: form.careers_page_url.trim(),
        team_story: form.team_story.trim(),
        values_in_practice: form.values_in_practice.trim(),
        union_status: form.union_status || "unknown",
        hiring_contact_email: form.hiring_contact_email.trim(),
        actively_recruiting: !!form.actively_recruiting,
        open_to_general_interest: !!form.open_to_general_interest,
        status: publish ? "published" : "draft",
      };
      if (existing) await base44.entities.EmployerBrandProfile.update(existing.id, data);
      else await base44.entities.EmployerBrandProfile.create(data);

      if (org) {
        const hiring_status = form.actively_recruiting ? "actively_hiring" : org.hiring_status;
        if (hiring_status !== org.hiring_status) {
          await base44.functions.invoke("saveOrganizationProfile", { org_id: org.id, fields: { hiring_status } });
        }
      }
      qc.invalidateQueries({ queryKey: ["employer-brand-edit", orgId] });
      qc.invalidateQueries({ queryKey: ["employer-brand", orgId] });
      toast.success(publish ? "Employer profile published" : "Draft saved");
      if (publish) navigate(createPageUrl("OrgProfile") + `?id=${orgId}`);
    } catch (e) {
      toast.error(e?.response?.data?.error || e?.message || "Could not save employer profile");
    } finally {
      setSaving(false);
    }
  };

  if (!orgId) return <div className="max-w-3xl mx-auto p-10 text-center text-black/50">Choose an organization first.</div>;
  if (!user || membershipLoading || isLoading) return <div className="min-h-[50vh] flex items-center justify-center"><div className="w-7 h-7 border-2 border-black/20 border-t-black rounded-full animate-spin" /></div>;
  if (!canEditOrg) return <div className="max-w-3xl mx-auto p-10 text-center text-black/50">You do not have permission to manage this organization.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link to={createPageUrl("OrgDashboard")} className="inline-flex items-center gap-1.5 text-sm text-black/45 hover:text-black mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to organizations
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-[#144fd9] text-sm font-semibold mb-2"><BriefcaseBusiness className="w-4 h-4" /> Employer Brand</div>
          <h1 className="text-3xl font-bold tracking-tight">What is it like to work at {org?.org_name || "your organization"}?</h1>
          <p className="text-black/50 mt-2 max-w-2xl">Build the company profile candidates see alongside your jobs. This is your Handshake/LinkedIn-style employer story, not a job description.</p>
        </div>
      </div>

      <div className="space-y-6">
        <section className="border border-black/10 rounded-2xl p-6 space-y-5">
          <div><h2 className="font-semibold text-lg">Culture & team</h2><p className="text-sm text-black/45">Help candidates understand your people, values and day-to-day environment.</p></div>
          <div><Label>What it’s like to work here</Label><Textarea rows={5} value={form.culture_summary} onChange={(e) => update("culture_summary", e.target.value)} className="mt-1.5" placeholder="Describe the working culture in plain language." /></div>
          <div><Label>Why join us</Label><Textarea rows={4} value={form.employee_value_proposition} onChange={(e) => update("employee_value_proposition", e.target.value)} className="mt-1.5" placeholder="What makes this a meaningful place to build a career?" /></div>
          <div><Label>Our team</Label><Textarea rows={4} value={form.team_story} onChange={(e) => update("team_story", e.target.value)} className="mt-1.5" /></div>
          <div><Label>Values in practice</Label><Textarea rows={4} value={form.values_in_practice} onChange={(e) => update("values_in_practice", e.target.value)} className="mt-1.5" /></div>
          <div><Label>Culture / meet-the-team video URL</Label><Input value={form.culture_video_url} onChange={(e) => update("culture_video_url", e.target.value)} className="mt-1.5" placeholder="https://..." /></div>
        </section>

        <section className="border border-black/10 rounded-2xl p-6 space-y-5">
          <div><h2 className="font-semibold text-lg">Workplace & benefits</h2><p className="text-sm text-black/45">Give candidates the practical details they usually have to hunt for.</p></div>
          <div className="grid md:grid-cols-2 gap-4">
            <div><Label>Workplace model</Label><Select value={form.workplace_model || ""} onValueChange={(v) => update("workplace_model", v)}><SelectTrigger className="mt-1.5"><SelectValue placeholder="Select" /></SelectTrigger><SelectContent><SelectItem value="remote">Remote</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem><SelectItem value="on_site">On-site</SelectItem><SelectItem value="varies">Varies by role</SelectItem></SelectContent></Select></div>
            <div><Label>Union status</Label><Select value={form.union_status || "unknown"} onValueChange={(v) => update("union_status", v)}><SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="unionized">Unionized</SelectItem><SelectItem value="partially_unionized">Partially unionized</SelectItem><SelectItem value="non_union">Non-union</SelectItem><SelectItem value="unknown">Not specified</SelectItem></SelectContent></Select></div>
          </div>
          <div><Label>Workplace details</Label><Textarea rows={3} value={form.workplace_details} onChange={(e) => update("workplace_details", e.target.value)} className="mt-1.5" placeholder="Office locations, travel expectations, remote norms, etc." /></div>
          <div><Label>Benefits</Label><Textarea rows={4} value={form.benefits_summary} onChange={(e) => update("benefits_summary", e.target.value)} className="mt-1.5" /></div>
          <div><Label>Professional development</Label><Textarea rows={4} value={form.professional_development} onChange={(e) => update("professional_development", e.target.value)} className="mt-1.5" placeholder="Training, mentorship, coaching, conferences, career pathways..." /></div>
          <div><Label>Internships & fellowships</Label><Textarea rows={3} value={form.internships_fellowships_summary} onChange={(e) => update("internships_fellowships_summary", e.target.value)} className="mt-1.5" /></div>
        </section>

        <section className="border border-black/10 rounded-2xl p-6 space-y-5">
          <div><h2 className="font-semibold text-lg">Hiring</h2><p className="text-sm text-black/45">Set expectations and give candidates a clear path into your organization.</p></div>
          <div><Label>Hiring process</Label><Textarea rows={4} value={form.hiring_process} onChange={(e) => update("hiring_process", e.target.value)} className="mt-1.5" placeholder="For example: application review → first interview → exercise → final interview." /></div>
          <div className="grid md:grid-cols-2 gap-4">
            <div><Label>Careers page</Label><Input value={form.careers_page_url} onChange={(e) => update("careers_page_url", e.target.value)} className="mt-1.5" placeholder="https://..." /></div>
            <div><Label>Hiring contact email</Label><Input type="email" value={form.hiring_contact_email} onChange={(e) => update("hiring_contact_email", e.target.value)} className="mt-1.5" /></div>
          </div>
          <div className="space-y-3 pt-1">
            <label className="flex items-start gap-3 text-sm"><Checkbox checked={form.actively_recruiting} onCheckedChange={(v) => update("actively_recruiting", v)} /><span><strong>Actively recruiting</strong><span className="block text-black/45">Show candidates that your organization is currently hiring.</span></span></label>
            <label className="flex items-start gap-3 text-sm"><Checkbox checked={form.open_to_general_interest} onCheckedChange={(v) => update("open_to_general_interest", v)} /><span><strong>Open to general interest</strong><span className="block text-black/45">Candidates may express interest even when no specific job is open.</span></span></label>
          </div>
        </section>

        <div className="flex flex-wrap gap-3 justify-end">
          <Button variant="outline" disabled={saving} onClick={() => handleSave(false)} className="rounded-full"><Save className="w-4 h-4 mr-2" /> Save Draft</Button>
          <Button disabled={saving} onClick={() => handleSave(true)} className="rounded-full bg-black text-white hover:bg-black/85">{saving ? "Saving…" : "Publish Employer Profile"}</Button>
        </div>
      </div>
    </div>
  );
}