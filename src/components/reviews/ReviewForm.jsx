import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BadgeCheck, BriefcaseBusiness, Users } from "lucide-react";
import { toast } from "sonner";

const RELATIONSHIPS = [
  ["paid_client", "Paid client", "You hired and paid this provider"],
  ["organization_hired", "My organization hired them", "Your organization directly engaged them"],
  ["collaborator", "Collaborator", "You worked alongside them on a project"],
  ["partner", "Partner", "Your organizations partnered together"],
  ["subcontractor", "Subcontractor / prime", "You worked together in a contracted team"],
  ["colleague", "Professional colleague", "You directly observed their work"],
  ["used_product", "Product / platform client", "You used their technology or product"],
];

const CLIENT_TYPES = [
  ["federal_candidate", "Federal candidate campaign"], ["statewide_candidate", "Statewide campaign"],
  ["state_legislative_candidate", "State legislative campaign"], ["local_candidate", "Local campaign"],
  ["ballot_measure", "Ballot measure"], ["party_committee", "Party committee"],
  ["pac_super_pac", "PAC / Super PAC"], ["independent_expenditure", "Independent expenditure"],
  ["nonprofit_501c3", "501(c)(3)"], ["nonprofit_501c4", "501(c)(4)"], ["labor_union", "Labor union"],
  ["advocacy_organization", "Advocacy organization"], ["coalition", "Coalition"],
  ["membership_organization", "Membership organization"], ["other", "Other"],
];

export default function ReviewForm({ orgId, onSuccess }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    relationship_type: "", headline: "", recommendation_text: "", recommender_org: "", recommender_title: "",
    project_name: "", project_type: "", client_type: "", cycle_year: "", region: "", strength_tags: "",
    engagement_size: "", repeat_client: false, would_serve_as_reference: false, visibility: "public",
    sentiment: "positive",
    direct_experience_attested: false, verification_contact_allowed: true, service_category_slugs: [],
  });

  useEffect(() => { base44.auth.me().then(setUser).catch(() => {}); }, []);

  const { data: serviceCategories = [] } = useQuery({
    queryKey: ["recommendation-service-categories"],
    queryFn: () => base44.entities.ServiceCategory.filter({ status: "active" }, "sort_order", 500),
  });

  const toggleService = (slug) => setFormData((prev) => ({
    ...prev,
    service_category_slugs: prev.service_category_slugs.includes(slug)
      ? prev.service_category_slugs.filter((s) => s !== slug)
      : [...prev.service_category_slugs, slug],
  }));

  const submitRecommendation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Please sign in to recommend a provider");
      if (!formData.relationship_type) throw new Error("Please tell us how you worked with this provider");
      if (!formData.recommendation_text.trim()) throw new Error("Please write your recommendation");
      if (!formData.direct_experience_attested) throw new Error("Please confirm that this recommendation is based on direct professional experience");
      await base44.functions.invoke("submitRecommendation", {
        org_id: orgId,
        headline: formData.headline,
        recommendation_text: formData.recommendation_text,
        relationship_type: formData.relationship_type,
        recommender_org: formData.recommender_org,
        recommender_title: formData.recommender_title,
        project_name: formData.project_name,
        project_type: formData.project_type,
        client_type: formData.client_type,
        cycle_year: formData.cycle_year,
        region: formData.region,
        service_category_slugs: formData.service_category_slugs,
        strength_tags: formData.strength_tags.split(",").map((s) => s.trim()).filter(Boolean),
        engagement_size: formData.engagement_size,
        repeat_client: formData.repeat_client,
        would_serve_as_reference: formData.would_serve_as_reference,
        visibility: formData.visibility,
        sentiment: formData.sentiment,
        direct_experience_attested: formData.direct_experience_attested,
        verification_contact_allowed: formData.verification_contact_allowed,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recommendations"] });
      toast.success(
        formData.sentiment === "concern"
          ? "Concern submitted to GAIN Power for review."
          : "Recommendation sent to the provider for approval."
      );
      setFormData({ relationship_type: "", headline: "", recommendation_text: "", recommender_org: "", recommender_title: "", project_name: "", project_type: "", client_type: "", cycle_year: "", region: "", strength_tags: "", engagement_size: "", repeat_client: false, would_serve_as_reference: false, visibility: "public", sentiment: "positive", direct_experience_attested: false, verification_contact_allowed: true, service_category_slugs: [] });
      onSuccess?.();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><BadgeCheck className="w-5 h-5 text-[#144fd9]" /> Recommend this provider</CardTitle>
        <p className="text-sm text-black/60">Share professional experience that can help another GAIN member make a better hiring decision. There are no scores or star ratings.</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <Label>Is this a positive recommendation or a concern? *</Label>
          <div className="grid sm:grid-cols-2 gap-2 mt-2">
            {[
              ["positive", "Positive recommendation", "Goes to the provider to approve and publish."],
              ["concern", "Concern / negative experience", "Goes to GAIN Power for review. The provider cannot remove it."],
            ].map(([value, label, desc]) => (
              <button key={value} type="button" onClick={() => setFormData({ ...formData, sentiment: value })}
                className={`rounded-xl border-2 px-4 py-3 text-left transition-all ${formData.sentiment === value ? "border-black bg-black text-white" : "border-black/10 hover:border-black/30"}`}>
                <p className="font-semibold text-sm">{label}</p>
                <p className={`text-xs mt-0.5 ${formData.sentiment === value ? "text-white/70" : "text-black/45"}`}>{desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label>How did you work with them? *</Label>
          <div className="grid sm:grid-cols-2 gap-2 mt-2">
            {RELATIONSHIPS.map(([value, label, desc]) => (
              <button key={value} type="button" onClick={() => setFormData({ ...formData, relationship_type: value })}
                className={`rounded-xl border-2 px-4 py-3 text-left transition-all ${formData.relationship_type === value ? "border-black bg-black text-white" : "border-black/10 hover:border-black/30"}`}>
                <p className="font-semibold text-sm">{label}</p><p className={`text-xs mt-0.5 ${formData.relationship_type === value ? "text-white/70" : "text-black/45"}`}>{desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div><Label>Your organization / campaign</Label><Input value={formData.recommender_org} onChange={(e) => setFormData({ ...formData, recommender_org: e.target.value })} placeholder="e.g., Smith for Senate" /></div>
          <div><Label>Your role at the time</Label><Input value={formData.recommender_title} onChange={(e) => setFormData({ ...formData, recommender_title: e.target.value })} placeholder="e.g., Campaign Manager" /></div>
        </div>

        <div><Label>Recommendation headline</Label><Input value={formData.headline} onChange={(e) => setFormData({ ...formData, headline: e.target.value })} placeholder="e.g., A strong partner for statewide persuasion mail" /></div>
        <div><Label>Your recommendation *</Label><Textarea value={formData.recommendation_text} onChange={(e) => setFormData({ ...formData, recommendation_text: e.target.value })} placeholder="What did they do, what stood out, and who would you recommend them for?" rows={5} /></div>

        <div className="border-t pt-5">
          <div className="flex items-center gap-2 mb-4"><BriefcaseBusiness className="w-4 h-4" /><h4 className="font-semibold text-sm">Experience context</h4></div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><Label>Project / engagement</Label><Input value={formData.project_name} onChange={(e) => setFormData({ ...formData, project_name: e.target.value })} placeholder="Optional project name" /></div>
            <div><Label>Type of work</Label><Input value={formData.project_type} onChange={(e) => setFormData({ ...formData, project_type: e.target.value })} placeholder="e.g., Paid media, direct mail, organizing" /></div>
            <div><Label>Client / campaign type</Label><select className="w-full h-10 border rounded-md px-3 bg-white text-sm" value={formData.client_type} onChange={(e) => setFormData({ ...formData, client_type: e.target.value })}><option value="">Select</option>{CLIENT_TYPES.map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            <div><Label>Year / cycle</Label><Input type="number" min="1990" max="2100" value={formData.cycle_year} onChange={(e) => setFormData({ ...formData, cycle_year: e.target.value })} placeholder="2026" /></div>
            <div><Label>Geography</Label><Input value={formData.region} onChange={(e) => setFormData({ ...formData, region: e.target.value })} placeholder="e.g., Nevada, Midwest, national" /></div>
            <div><Label>Engagement size (optional)</Label><select className="w-full h-10 border rounded-md px-3 bg-white text-sm" value={formData.engagement_size} onChange={(e) => setFormData({ ...formData, engagement_size: e.target.value })}><option value="">Not specified</option><option value="under_10k">Under $10K</option><option value="10k_50k">$10K–$50K</option><option value="50k_250k">$50K–$250K</option><option value="250k_1m">$250K–$1M</option><option value="1m_plus">$1M+</option><option value="prefer_not_to_say">Prefer not to say</option></select></div>
          </div>
        </div>

        {serviceCategories.length > 0 && <div><Label>Services you actually used</Label><div className="flex flex-wrap gap-2 mt-2">{serviceCategories.filter((c) => c.level === "marketplace_category" || !c.parent_slug).map((c) => <button type="button" key={c.id} onClick={() => toggleService(c.slug)} className={`text-xs px-3 py-1.5 rounded-full border ${formData.service_category_slugs.includes(c.slug) ? "bg-[#144fd9] text-white border-[#144fd9]" : "border-black/15 text-black/60"}`}>{c.name}</button>)}</div></div>}
        <div><Label>What are they especially strong at?</Label><Input value={formData.strength_tags} onChange={(e) => setFormData({ ...formData, strength_tags: e.target.value })} placeholder="Comma separated: strategy, fast turnaround, bilingual creative" /></div>

        <div className="grid sm:grid-cols-2 gap-3">
          <label className="flex items-start gap-3 border rounded-xl p-4 text-sm"><input type="checkbox" className="mt-1" checked={formData.repeat_client} onChange={(e) => setFormData({ ...formData, repeat_client: e.target.checked })} /><span><strong>Repeat relationship</strong><br/><span className="text-black/50 text-xs">You hired or worked with them more than once</span></span></label>
          <label className="flex items-start gap-3 border rounded-xl p-4 text-sm"><input type="checkbox" className="mt-1" checked={formData.would_serve_as_reference} onChange={(e) => setFormData({ ...formData, would_serve_as_reference: e.target.checked })} /><span><strong>Open to being a reference</strong><br/><span className="text-black/50 text-xs">GAIN may connect an interested member with you</span></span></label>
        </div>

        <div><Label>Who can see your identity with this recommendation?</Label><div className="grid sm:grid-cols-3 gap-2 mt-2">{[
          ["public","Public","Your name, role and organization may appear"],
          ["members_only","GAIN members","Only approved members can see your attribution"],
          ["verified_anonymous","Verified anonymous","GAIN verifies you; your identity is not published"],
        ].map(([v,l,d]) => <button type="button" key={v} onClick={() => setFormData({ ...formData, visibility: v })} className={`rounded-xl border-2 p-3 text-left ${formData.visibility === v ? "border-[#144fd9] bg-blue-50" : "border-black/10"}`}><p className="font-semibold text-sm">{l}</p><p className="text-xs text-black/50 mt-1">{d}</p></button>)}</div></div>

        <div className="space-y-3 rounded-xl border border-[#d8e3ff] bg-[#eef3ff] p-4">
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1" checked={formData.direct_experience_attested} onChange={(e) => setFormData({ ...formData, direct_experience_attested: e.target.checked })} /><span><strong>I am recommending this provider based on direct professional experience.</strong><br/><span className="text-xs text-black/55">I directly hired, worked with, partnered with, observed, or used this provider in the relationship described above.</span></span></label>
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1" checked={formData.verification_contact_allowed} onChange={(e) => setFormData({ ...formData, verification_contact_allowed: e.target.checked })} /><span><strong>GAIN may contact me to verify the relationship or context.</strong><br/><span className="text-xs text-black/55">Verification information stays separate from the published recommendation.</span></span></label>
        </div>

        <div className="bg-slate-50 border rounded-xl p-4 flex gap-3"><Users className="w-5 h-5 shrink-0 text-[#144fd9]"/><p className="text-sm text-black/65"><strong>Positive recommendations are published once the provider approves them.</strong> Concerns go to GAIN Power for review, and the provider cannot remove them. A verified label confirms relationship/context review, not a GAIN endorsement of the provider.</p></div>
        <Button onClick={() => submitRecommendation.mutate()} disabled={submitRecommendation.isPending || !formData.direct_experience_attested} className="w-full bg-black text-white hover:bg-black/80">{submitRecommendation.isPending ? "Submitting…" : "Submit Recommendation for Review"}</Button>
      </CardContent>
    </Card>
  );
}