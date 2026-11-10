import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, Plus, Save, Trash2, ShieldCheck, Clock3 } from "lucide-react";

const PRICING_MODELS = [
  ["retainer", "Retainer"], ["commission_percentage", "Commission / percentage"], ["hourly", "Hourly"],
  ["fixed_project", "Fixed project"], ["subscription", "Subscription"], ["usage_based", "Usage based"],
  ["custom_proposal", "Custom proposal"], ["free", "Free"], ["other", "Other"],
];

const AVAILABILITY = [["accepting", "Accepting clients"], ["limited", "Limited availability"], ["paused", "Not currently accepting"]];

const emptyService = {
  id: null,
  title: "",
  description: "",
  service_category_slug: "",
  capability_tag_slugs: [],
  marketplace_tag_slugs: [],
  pricing_model: "custom_proposal",
  starting_price: "",
  price_unit: "",
  request_quote_enabled: true,
  contact_enabled: true,
  availability_status: "accepting",
  status: "active",
};

export default function MarketplaceListingManager() {
  const [params] = useSearchParams();
  const orgId = params.get("org_id") || "";
  const queryClient = useQueryClient();
  const [profile, setProfile] = useState(null);
  const [editingService, setEditingService] = useState(null);
  const [serviceTagSearch, setServiceTagSearch] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingService, setSavingService] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["marketplace-listing-manager", orgId],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMarketplaceListingManagerData", { org_id: orgId });
      return response?.data;
    },
    enabled: !!orgId,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["marketplace-manager-categories"],
    queryFn: () => base44.entities.ServiceCategory.filter({ status: "active" }, "sort_order", 500),
  });

  const { data: tags = [] } = useQuery({
    queryKey: ["marketplace-manager-tags"],
    queryFn: () => base44.entities.MarketplaceTag.filter({ status: "active" }, "sort_order", 5000),
  });

  useEffect(() => {
    if (!data?.organization) return;
    const org = data.organization;
    setProfile({
      tagline: org.tagline || "",
      about: org.about || "",
      website: org.website || "",
      contact_email: org.contact_email || "",
      show_contact_email: !!org.show_contact_email,
      scheduling_link: org.scheduling_link || "",
      primary_location: org.primary_location || "",
      remote_only: !!org.remote_only,
      geography_scope: org.geography_scope || "",
      states_served: org.states_served || [],
      geography_regions: org.geography_regions || [],
      availability_status: org.availability_status || "",
      pricing_narrative: org.pricing_narrative || "",
      pricing_models: org.pricing_models || [],
      pricing_transparent: !!org.pricing_transparent,
      pricing_summary: org.pricing_summary || "",
    });
  }, [data?.organization?.id]);

  const serviceFamilies = useMemo(() => categories.filter((c) => c.level === "service_family" && (!c.applies_to || c.applies_to.includes("organization"))), [categories]);
  const topCategoryMap = useMemo(() => new Map(categories.filter((c) => c.level === "marketplace_category" || !c.parent_slug).map((c) => [c.slug, c.name])), [categories]);
  const relevantTags = useMemo(() => {
    if (!editingService?.service_category_slug) return [];
    const service = serviceFamilies.find((c) => c.slug === editingService.service_category_slug);
    const parent = service?.parent_slug;
    const q = serviceTagSearch.trim().toLowerCase();
    return tags.filter((tag) => {
      if (tag.applies_to?.length && !tag.applies_to.includes("organization")) return false;
      const inFamily = tag.service_family_slug === editingService.service_category_slug;
      const inCategory = parent && tag.service_category_slug === parent && !tag.service_family_slug;
      if (!inFamily && !inCategory) return false;
      return !q || tag.name?.toLowerCase().includes(q) || tag.slug?.toLowerCase().includes(q);
    }).slice(0, 80);
  }, [editingService?.service_category_slug, serviceFamilies, tags, serviceTagSearch]);

  if (!orgId) return <div className="max-w-3xl mx-auto p-8">Missing organization.</div>;
  if (isLoading) return <div className="min-h-[50vh] flex items-center justify-center"><div className="w-8 h-8 border-4 border-black/15 border-t-black rounded-full animate-spin" /></div>;
  if (error || !data?.organization) return <div className="max-w-3xl mx-auto p-8"><h1 className="text-2xl font-bold">Marketplace listing unavailable</h1><p className="text-black/50 mt-2">{error?.response?.data?.error || error?.message || "We couldn't load this listing."}</p></div>;

  const org = data.organization;
  const services = data.services || [];
  const reviewedFields = [
    ["Political market position", org.provider_market_position?.replace(/_/g, " ") || "Not yet reviewed"],
    ["Democratic / progressive only", org.progressive_clients_only ? "Yes" : "Not marked"],
    ["Ownership", [org.women_owned && "Women-owned", org.black_owned && "Black-owned", org.latino_owned && "Latino-owned", org.aapi_owned && "AAPI-owned", org.lgbtq_owned && "LGBTQ+-owned", org.veteran_owned && "Veteran-owned", org.worker_owned && "Worker-owned"].filter(Boolean).join(", ") || "Not yet reviewed"],
    ["Verification", org.is_verified || org.verification_status === "verified" ? "GAIN verified" : "Not verified"],
  ];

  const saveProfile = async () => {
    setSavingProfile(true);
    try {
      await base44.functions.invoke("updateMarketplaceListing", { org_id: orgId, action: "update_profile", profile });
      await refetch();
      toast.success("Marketplace profile updated and freshness confirmed.");
    } catch (e) {
      toast.error(e?.response?.data?.error || e?.message || "Unable to save profile");
    } finally { setSavingProfile(false); }
  };

  const confirmAccurate = async () => {
    setConfirming(true);
    try {
      await base44.functions.invoke("markMarketplaceListingFresh", { org_id: orgId, action: "confirmed" });
      await refetch();
      toast.success("Marketplace listing confirmed as accurate.");
    } catch (e) {
      toast.error(e?.response?.data?.error || e?.message || "Unable to confirm listing");
    } finally { setConfirming(false); }
  };

  const saveService = async () => {
    if (!editingService?.title?.trim() || !editingService?.service_category_slug) return toast.error("Service name and service family are required.");
    setSavingService(true);
    try {
      const service = {
        ...editingService,
        starting_price: editingService.starting_price === "" ? null : Number(editingService.starting_price),
      };
      await base44.functions.invoke("updateMarketplaceListing", { org_id: orgId, action: "upsert_service", service_id: editingService.id || undefined, service });
      setEditingService(null);
      setServiceTagSearch("");
      await refetch();
      toast.success("Service saved.");
    } catch (e) {
      toast.error(e?.response?.data?.error || e?.message || "Unable to save service");
    } finally { setSavingService(false); }
  };

  const archiveService = async (service) => {
    if (!window.confirm(`Remove “${service.title}” from active marketplace discovery?`)) return;
    try {
      await base44.functions.invoke("updateMarketplaceListing", { org_id: orgId, action: "archive_service", service_id: service.id });
      await refetch();
      toast.success("Service archived.");
    } catch (e) { toast.error(e?.response?.data?.error || "Unable to archive service"); }
  };

  const toggleServiceTag = (slug) => {
    const selected = new Set([...(editingService.capability_tag_slugs || []), ...(editingService.marketplace_tag_slugs || [])]);
    selected.has(slug) ? selected.delete(slug) : selected.add(slug);
    setEditingService({ ...editingService, capability_tag_slugs: Array.from(selected), marketplace_tag_slugs: [] });
  };

  return <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
    <div className="flex items-start justify-between gap-4 flex-wrap">
      <div>
        <Link to="/OrgDashboard" className="text-sm text-black/45 hover:text-black inline-flex items-center gap-1 mb-3"><ArrowLeft className="w-4 h-4" /> My Organizations</Link>
        <h1 className="text-3xl font-bold tracking-tight">Manage Business & Consultant Listing</h1>
        <p className="text-black/50 mt-1">{org.org_name}</p>
      </div>
      <div className="flex gap-2 flex-wrap">
        <Button variant="outline" className="rounded-full" onClick={confirmAccurate} disabled={confirming}><CheckCircle2 className="w-4 h-4 mr-1.5" />{confirming ? "Confirming…" : "Everything is still accurate"}</Button>
        <Link to={`/org/${org.slug || org.id}`}><Button variant="outline" className="rounded-full">View public page</Button></Link>
      </div>
    </div>

    <div className="grid md:grid-cols-3 gap-4">
      <div className="rounded-2xl border border-black/10 p-5 bg-white"><p className="text-xs uppercase tracking-wider text-black/40 font-semibold">Claim status</p><p className="font-semibold mt-2">Admin approved</p><p className="text-xs text-black/45 mt-1">Only approved organization managers can edit this page.</p></div>
      <div className="rounded-2xl border border-black/10 p-5 bg-white"><p className="text-xs uppercase tracking-wider text-black/40 font-semibold">Last confirmed</p><p className="font-semibold mt-2">{org.marketplace_last_confirmed_at ? new Date(org.marketplace_last_confirmed_at).toLocaleDateString() : "Not yet confirmed"}</p></div>
      <div className="rounded-2xl border border-black/10 p-5 bg-white"><p className="text-xs uppercase tracking-wider text-black/40 font-semibold">Last updated</p><p className="font-semibold mt-2">{org.marketplace_last_updated_at ? new Date(org.marketplace_last_updated_at).toLocaleDateString() : "Not yet updated by provider"}</p></div>
    </div>

    <section className="rounded-2xl border border-black/10 bg-white p-6 space-y-5">
      <div><h2 className="text-xl font-bold">Public marketplace profile</h2><p className="text-sm text-black/50 mt-1">Routine provider-supplied information. Saving also confirms the page is current.</p></div>
      <div className="grid md:grid-cols-2 gap-5">
        <div className="space-y-2"><Label>Tagline</Label><Input value={profile?.tagline || ""} onChange={(e) => setProfile({ ...profile, tagline: e.target.value })} /></div>
        <div className="space-y-2"><Label>Website</Label><Input value={profile?.website || ""} onChange={(e) => setProfile({ ...profile, website: e.target.value })} /></div>
        <div className="md:col-span-2 space-y-2"><Label>About</Label><Textarea rows={5} value={profile?.about || ""} onChange={(e) => setProfile({ ...profile, about: e.target.value })} /></div>
        <div className="space-y-2"><Label>Primary location</Label><Input value={profile?.primary_location || ""} onChange={(e) => setProfile({ ...profile, primary_location: e.target.value })} /></div>
        <div className="space-y-2"><Label>Geographic scope</Label><Input value={profile?.geography_scope || ""} onChange={(e) => setProfile({ ...profile, geography_scope: e.target.value })} placeholder="National, Northeast, statewide…" /></div>
        <div className="space-y-2"><Label>States served</Label><Input value={(profile?.states_served || []).join(", ")} onChange={(e) => setProfile({ ...profile, states_served: e.target.value.split(",").map(v => v.trim()).filter(Boolean) })} placeholder="Virginia, North Carolina, Georgia" /></div>
        <div className="space-y-2"><Label>Regions served</Label><Input value={(profile?.geography_regions || []).join(", ")} onChange={(e) => setProfile({ ...profile, geography_regions: e.target.value.split(",").map(v => v.trim()).filter(Boolean) })} placeholder="South, Midwest, National" /></div>
        <div className="space-y-2"><Label>Contact email</Label><Input type="email" value={profile?.contact_email || ""} onChange={(e) => setProfile({ ...profile, contact_email: e.target.value })} /></div>
        <div className="space-y-2"><Label>Scheduling link</Label><Input value={profile?.scheduling_link || ""} onChange={(e) => setProfile({ ...profile, scheduling_link: e.target.value })} /></div>
        <div className="space-y-2"><Label>Overall availability</Label><select className="w-full h-10 rounded-md border border-input px-3" value={profile?.availability_status || ""} onChange={(e) => setProfile({ ...profile, availability_status: e.target.value })}><option value="">Not specified</option>{AVAILABILITY.map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        <div className="space-y-2"><Label>Pricing summary</Label><Input value={profile?.pricing_summary || ""} onChange={(e) => setProfile({ ...profile, pricing_summary: e.target.value })} placeholder="Custom proposals based on scope" /></div>
        <div className="md:col-span-2 space-y-2"><Label>Pricing & engagement model</Label><Textarea rows={4} value={profile?.pricing_narrative || ""} onChange={(e) => setProfile({ ...profile, pricing_narrative: e.target.value })} /></div>
      </div>
      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={!!profile?.remote_only} onChange={(e) => setProfile({ ...profile, remote_only: e.target.checked })} /> Remote-only provider</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={!!profile?.show_contact_email} onChange={(e) => setProfile({ ...profile, show_contact_email: e.target.checked })} /> Show contact email publicly</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={!!profile?.pricing_transparent} onChange={(e) => setProfile({ ...profile, pricing_transparent: e.target.checked })} /> Pricing information is public</label>
      </div>
      <Button onClick={saveProfile} disabled={savingProfile} className="rounded-full bg-black text-white"><Save className="w-4 h-4 mr-1.5" />{savingProfile ? "Saving…" : "Save marketplace profile"}</Button>
    </section>

    <section className="rounded-2xl border border-[#d8e3ff] bg-[#f7f9ff] p-6">
      <div className="flex items-start gap-3"><ShieldCheck className="w-5 h-5 text-[#144fd9] mt-0.5" /><div className="flex-1"><h2 className="font-bold">GAIN-reviewed information</h2><p className="text-sm text-black/50 mt-1">These fields affect trust, identity, ownership, or political-market classification. Organization managers cannot change them directly.</p><div className="grid md:grid-cols-2 gap-3 mt-4">{reviewedFields.map(([label,value]) => <div key={label} className="rounded-xl border border-[#d8e3ff] bg-white p-3"><p className="text-[11px] uppercase tracking-wider text-black/40 font-semibold">{label}</p><p className="text-sm mt-1 capitalize">{value}</p></div>)}</div><p className="text-xs text-black/45 mt-4">Need to correct one of these? Contact GAIN Power and we’ll review the supporting information before changing the canonical record.</p></div></div>
    </section>

    <section className="rounded-2xl border border-black/10 bg-white p-6 space-y-5">
      <div className="flex items-start justify-between gap-4"><div><h2 className="text-xl font-bold">Services for hire</h2><p className="text-sm text-black/50 mt-1">These use the same service families and controlled tags buyers search in the marketplace.</p></div><Button variant="outline" className="rounded-full" onClick={() => { setEditingService({ ...emptyService }); setServiceTagSearch(""); }}><Plus className="w-4 h-4 mr-1.5" /> Add service</Button></div>
      <div className="space-y-3">{services.filter(s => s.status !== "archived").map((service) => {
        const category = serviceFamilies.find((c) => c.slug === service.service_category_slug);
        return <div key={service.id} className="rounded-xl border border-black/10 p-4 flex items-start justify-between gap-4"><div><div className="flex items-center gap-2 flex-wrap"><h3 className="font-semibold">{service.title}</h3><Badge variant="outline">{service.status}</Badge></div><p className="text-xs text-[#144fd9] mt-1">{category ? `${topCategoryMap.get(category.parent_slug) || ""} · ${category.name}` : service.service_category_slug}</p>{service.description && <p className="text-sm text-black/55 mt-2 line-clamp-2">{service.description}</p>}</div><div className="flex gap-2"><Button size="sm" variant="outline" className="rounded-full" onClick={() => { setEditingService({ ...service, starting_price: service.starting_price ?? "" }); setServiceTagSearch(""); }}>Edit</Button><Button size="icon" variant="ghost" className="text-red-600" onClick={() => archiveService(service)}><Trash2 className="w-4 h-4" /></Button></div></div>;
      })}{services.filter(s => s.status !== "archived").length === 0 && <p className="text-sm text-black/40 py-5 text-center">No active marketplace services yet.</p>}</div>
    </section>

    {editingService && <section className="rounded-2xl border-2 border-[#144fd9] bg-white p-6 space-y-5">
      <div className="flex items-center justify-between"><div><h2 className="text-xl font-bold">{editingService.id ? "Edit service" : "Add service"}</h2><p className="text-sm text-black/50">Provider-supplied service information is labeled as self-reported in the data model.</p></div><Button variant="ghost" onClick={() => setEditingService(null)}>Cancel</Button></div>
      <div className="grid md:grid-cols-2 gap-5">
        <div className="space-y-2"><Label>Service name *</Label><Input value={editingService.title} onChange={(e) => setEditingService({ ...editingService, title: e.target.value })} /></div>
        <div className="space-y-2"><Label>Service family *</Label><select className="w-full h-10 rounded-md border border-input px-3" value={editingService.service_category_slug} onChange={(e) => setEditingService({ ...editingService, service_category_slug: e.target.value, capability_tag_slugs: [], marketplace_tag_slugs: [] })}><option value="">Choose a service family</option>{serviceFamilies.map((family) => <option key={family.slug} value={family.slug}>{topCategoryMap.get(family.parent_slug) ? `${topCategoryMap.get(family.parent_slug)} — ` : ""}{family.name}</option>)}</select></div>
        <div className="md:col-span-2 space-y-2"><Label>Description</Label><Textarea rows={4} value={editingService.description || ""} onChange={(e) => setEditingService({ ...editingService, description: e.target.value })} /></div>
        <div className="space-y-2"><Label>Availability</Label><select className="w-full h-10 rounded-md border border-input px-3" value={editingService.availability_status || "accepting"} onChange={(e) => setEditingService({ ...editingService, availability_status: e.target.value })}>{AVAILABILITY.map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        <div className="space-y-2"><Label>Pricing model</Label><select className="w-full h-10 rounded-md border border-input px-3" value={editingService.pricing_model || "custom_proposal"} onChange={(e) => setEditingService({ ...editingService, pricing_model: e.target.value })}>{PRICING_MODELS.map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select></div>
        <div className="space-y-2"><Label>Starting price (optional)</Label><Input type="number" min="0" value={editingService.starting_price ?? ""} onChange={(e) => setEditingService({ ...editingService, starting_price: e.target.value })} /></div>
        <div className="space-y-2"><Label>Price unit</Label><Input value={editingService.price_unit || ""} onChange={(e) => setEditingService({ ...editingService, price_unit: e.target.value })} placeholder="per month, per project…" /></div>
      </div>
      {editingService.service_category_slug && <div className="space-y-3"><div className="flex items-center justify-between gap-3"><div><Label>Capabilities & specialties</Label><p className="text-xs text-black/45 mt-1">Only controlled tags relevant to this service family are shown.</p></div><Input className="max-w-xs" placeholder="Find a capability…" value={serviceTagSearch} onChange={(e) => setServiceTagSearch(e.target.value)} /></div><div className="flex flex-wrap gap-2 max-h-56 overflow-auto rounded-xl border border-black/10 p-3">{relevantTags.map((tag) => { const selected = [...(editingService.capability_tag_slugs || []), ...(editingService.marketplace_tag_slugs || [])].includes(tag.slug); return <button type="button" key={tag.slug} onClick={() => toggleServiceTag(tag.slug)} className={`rounded-full border px-3 py-1.5 text-xs ${selected ? "bg-black text-white border-black" : "bg-white border-black/10 text-black/60"}`}>{tag.name}</button>; })}{relevantTags.length === 0 && <p className="text-xs text-black/40">No controlled tags are currently mapped to this service family.</p>}</div></div>}
      <div className="flex flex-wrap gap-4 text-sm"><label className="flex items-center gap-2"><input type="checkbox" checked={editingService.request_quote_enabled !== false} onChange={(e) => setEditingService({ ...editingService, request_quote_enabled: e.target.checked })} /> Allow proposal / quote requests</label><label className="flex items-center gap-2"><input type="checkbox" checked={editingService.contact_enabled !== false} onChange={(e) => setEditingService({ ...editingService, contact_enabled: e.target.checked })} /> Allow contact</label></div>
      <Button onClick={saveService} disabled={savingService} className="rounded-full bg-[#144fd9] text-white"><Save className="w-4 h-4 mr-1.5" />{savingService ? "Saving…" : "Save service"}</Button>
    </section>}

    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 flex items-start gap-3"><Clock3 className="w-5 h-5 text-amber-700 mt-0.5" /><div><p className="font-semibold text-amber-900">Keep it current</p><p className="text-sm text-amber-800/80 mt-1">GAIN will remind approved managers when this marketplace page has not been confirmed. After six months without a manager update or confirmation, the marketplace listing can be archived until it is reconfirmed.</p></div></div>
  </div>;
}
