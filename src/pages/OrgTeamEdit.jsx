import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft, Building2, CheckCircle2, Plus, Save, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const RELATIONSHIP_TYPES = [
  ["employee", "Staff / Employee"],
  ["founder", "Founder / Co-Founder"],
  ["owner", "Owner"],
  ["consultant", "Consultant"],
  ["board_member", "Board Member"],
  ["advisor", "Advisor"],
  ["intern", "Intern"],
  ["fellow", "Fellow"],
  ["volunteer", "Volunteer"],
  ["other", "Other"],
];

const EMPTY_REL = { person_email: "", title: "", relationship_type: "employee", start_date: "", is_public: true };
const EMPTY_MANUAL = { name: "", title: "", bio: "", pronouns: "", linkedin_url: "", is_leadership: false, is_public: true, sort_order: 0 };

export default function OrgTeamEdit() {
  const urlParams = new URLSearchParams(window.location.search);
  const orgId = urlParams.get("org_id");
  const qc = useQueryClient();
  const [user, setUser] = useState(null);
  const [memberSearch, setMemberSearch] = useState("");
  const [relationshipForm, setRelationshipForm] = useState(EMPTY_REL);
  const [savingRelationship, setSavingRelationship] = useState(false);
  const [editingManual, setEditingManual] = useState(null);
  const [manualForm, setManualForm] = useState(EMPTY_MANUAL);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      setUser(await base44.auth.me());
    })();
  }, []);

  const { data: memberships = [], isLoading: membershipLoading } = useQuery({
    queryKey: ["team-manage-membership", orgId, user?.email],
    queryFn: () => base44.entities.OrgMembership.filter({ org_id: orgId, user_email: user.email }),
    enabled: !!orgId && !!user,
  });
  const membership = memberships[0];
  const canManage = user?.role === "admin" || membership?.org_role === "owner" || membership?.org_role === "admin";

  const { data: org } = useQuery({
    queryKey: ["team-manage-org", orgId],
    queryFn: async () => (await base44.entities.Organization.filter({ id: orgId }))[0],
    enabled: !!orgId && !!canManage,
  });

  const { data: profiles = [] } = useQuery({
    queryKey: ["team-member-options"],
    queryFn: () => base44.entities.MemberProfile.filter({ status: "approved" }, "full_name", 500),
    enabled: !!canManage,
  });

  const { data: relationships = [] } = useQuery({
    queryKey: ["team-relationships", orgId],
    queryFn: () => base44.entities.PersonOrganizationRelationship.filter({ org_id: orgId }, "-is_current", 300),
    enabled: !!orgId && !!canManage,
  });

  const { data: manualMembers = [] } = useQuery({
    queryKey: ["team-edit", orgId],
    queryFn: () => base44.entities.TeamMember.filter({ org_id: orgId }, "sort_order"),
    enabled: !!orgId && !!canManage,
  });

  const profileMap = useMemo(() => new Map(profiles.map((p) => [p.user_email, p])), [profiles]);
  const connectedEmails = useMemo(() => new Set(relationships.filter((r) => r.is_current).map((r) => r.person_email)), [relationships]);
  const filteredProfiles = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return profiles.filter((p) => {
      if (connectedEmails.has(p.user_email)) return false;
      if (!q) return true;
      return p.full_name?.toLowerCase().includes(q) || p.user_email?.toLowerCase().includes(q) || p.current_title?.toLowerCase().includes(q) || p.current_employer?.toLowerCase().includes(q);
    }).slice(0, 20);
  }, [profiles, memberSearch, connectedEmails]);

  const saveRelationship = async () => {
    if (!relationshipForm.person_email) return toast.error("Choose a GAIN member");
    if (!relationshipForm.title.trim()) return toast.error("Add the person's role or title");
    const profile = profileMap.get(relationshipForm.person_email);
    if (!profile || !org) return toast.error("Member or organization not found");
    setSavingRelationship(true);
    try {
      await base44.entities.PersonOrganizationRelationship.create({
        person_email: profile.user_email,
        person_name: profile.full_name,
        org_id: org.id,
        org_name: org.org_name,
        title: relationshipForm.title.trim(),
        relationship_type: relationshipForm.relationship_type,
        is_current: true,
        start_date: relationshipForm.start_date || undefined,
        is_public: !!relationshipForm.is_public,
        is_verified: true,
        source: "organization_submitted",
      });
      toast.success(`${profile.full_name} connected to ${org.org_name}`);
      setRelationshipForm(EMPTY_REL);
      setMemberSearch("");
      qc.invalidateQueries({ queryKey: ["team-relationships", orgId] });
      qc.invalidateQueries({ queryKey: ["person-org-relationships", orgId] });
    } catch (e) {
      toast.error(e?.response?.data?.error || e?.message || "Could not connect team member");
    } finally {
      setSavingRelationship(false);
    }
  };

  const endRelationship = async (rel) => {
    try {
      await base44.entities.PersonOrganizationRelationship.update(rel.id, {
        is_current: false,
        end_date: new Date().toISOString().slice(0, 10),
      });
      qc.invalidateQueries({ queryKey: ["team-relationships", orgId] });
      qc.invalidateQueries({ queryKey: ["person-org-relationships", orgId] });
      toast.success("Relationship moved to past experience");
    } catch (e) {
      toast.error(e?.response?.data?.error || e?.message || "Could not update relationship");
    }
  };

  const saveManual = async () => {
    if (!manualForm.name.trim()) return toast.error("Name is required");
    if (editingManual) {
      await base44.entities.TeamMember.update(editingManual, { ...manualForm, org_id: orgId });
      toast.success("Legacy team card updated");
    } else {
      await base44.entities.TeamMember.create({ ...manualForm, org_id: orgId, sort_order: manualMembers.length });
      toast.success("Legacy team card added");
    }
    setEditingManual(null);
    setManualForm(EMPTY_MANUAL);
    qc.invalidateQueries({ queryKey: ["team-edit", orgId] });
  };

  const editManual = (m) => {
    setEditingManual(m.id);
    setManualForm({ name: m.name || "", title: m.title || "", bio: m.bio || "", pronouns: m.pronouns || "", linkedin_url: m.linkedin_url || "", is_leadership: !!m.is_leadership, is_public: m.is_public !== false, sort_order: m.sort_order || 0, headshot: m.headshot || "" });
  };

  const deleteManual = async (id) => {
    await base44.entities.TeamMember.delete(id);
    qc.invalidateQueries({ queryKey: ["team-edit", orgId] });
    toast.success("Legacy team card removed");
  };

  const uploadManualHeadshot = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setManualForm((prev) => ({ ...prev, headshot: file_url }));
  };

  if (!orgId) return <div className="max-w-3xl mx-auto p-10 text-center text-black/50">Choose an organization first.</div>;
  if (!user || membershipLoading) return <div className="min-h-[50vh] flex items-center justify-center"><div className="w-7 h-7 border-2 border-black/20 border-t-black rounded-full animate-spin" /></div>;
  if (!canManage) return <div className="max-w-3xl mx-auto p-10 text-center text-black/50">Only organization owners and admins can manage official team relationships.</div>;

  const currentRelationships = relationships.filter((r) => r.is_current);
  const pastRelationships = relationships.filter((r) => !r.is_current);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link to={createPageUrl("OrgDashboard")} className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-6"><ArrowLeft className="w-4 h-4" /> Back</Link>
      <div className="mb-8">
        <div className="flex items-center gap-2 text-[#144fd9] text-sm font-semibold mb-2"><UsersIcon /></div>
        <h1 className="text-3xl font-bold tracking-tight">Manage {org?.org_name || "Organization"} Team</h1>
        <p className="text-black/50 text-sm mt-2 max-w-2xl">Connect real GAIN member profiles to your organization. These verified relationships power the official Team tab and the professional graph. Organization access permissions are managed separately.</p>
      </div>

      <section className="border border-black/10 rounded-2xl p-6 mb-8 space-y-5">
        <div><h2 className="font-semibold text-lg">Connect a GAIN Member</h2><p className="text-sm text-black/45">Use this for staff, founders, board members, advisors, consultants, fellows, and other professional relationships.</p></div>
        <div>
          <Label>Find member</Label>
          <Input value={memberSearch} onChange={(e) => { setMemberSearch(e.target.value); setRelationshipForm((prev) => ({ ...prev, person_email: "" })); }} placeholder="Search by name, email, title, or employer..." className="mt-1" />
          <div className="mt-2 max-h-52 overflow-y-auto rounded-xl border border-black/8 divide-y divide-black/[0.05]">
            {filteredProfiles.map((p) => {
              const selected = relationshipForm.person_email === p.user_email;
              return <button type="button" key={p.id} onClick={() => { setRelationshipForm((prev) => ({ ...prev, person_email: p.user_email })); setMemberSearch(p.full_name); }} className={`w-full p-3 flex items-center gap-3 text-left ${selected ? "bg-[#144fd9]/5" : "hover:bg-black/[0.02]"}`}>
                <div className="w-9 h-9 rounded-full bg-black/5 overflow-hidden flex items-center justify-center shrink-0">{p.headshot ? <img src={p.headshot} alt="" className="w-full h-full object-cover" /> : <span className="font-bold text-black/20">{p.full_name?.[0]}</span>}</div>
                <div className="min-w-0"><div className="font-medium text-sm truncate">{p.full_name}</div><div className="text-xs text-black/40 truncate">{[p.current_title, p.current_employer].filter(Boolean).join(" · ") || p.user_email}</div></div>
              </button>;
            })}
            {filteredProfiles.length === 0 && <div className="p-4 text-sm text-black/45">No matching unconnected member found. If this person is not yet on GAIN, use the legacy/fallback section below or invite them to create a member profile.</div>}
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div><Label>Role / title</Label><Input value={relationshipForm.title} onChange={(e) => setRelationshipForm((prev) => ({ ...prev, title: e.target.value }))} className="mt-1" placeholder="e.g. Executive Director" /></div>
          <div><Label>Relationship type</Label><Select value={relationshipForm.relationship_type} onValueChange={(v) => setRelationshipForm((prev) => ({ ...prev, relationship_type: v }))}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger><SelectContent>{RELATIONSHIP_TYPES.map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select></div>
        </div>
        <div className="grid md:grid-cols-2 gap-4 items-end">
          <div><Label>Start date</Label><Input type="date" value={relationshipForm.start_date} onChange={(e) => setRelationshipForm((prev) => ({ ...prev, start_date: e.target.value }))} className="mt-1" /></div>
          <label className="flex items-center gap-2 text-sm pb-2"><Checkbox checked={relationshipForm.is_public} onCheckedChange={(v) => setRelationshipForm((prev) => ({ ...prev, is_public: !!v }))} /> Show on official Team tab</label>
        </div>
        <Button onClick={saveRelationship} disabled={savingRelationship} className="rounded-full bg-black text-white"><UserPlus className="w-4 h-4 mr-2" />{savingRelationship ? "Connecting…" : "Connect & Verify"}</Button>
      </section>

      <section className="mb-10">
        <div className="flex items-center justify-between mb-3"><h2 className="font-semibold text-lg">Current Verified Relationships</h2><Badge variant="outline">{currentRelationships.length}</Badge></div>
        <div className="space-y-3">
          {currentRelationships.length === 0 && <div className="border border-dashed border-black/15 rounded-2xl p-7 text-center text-sm text-black/40">No current professional relationships connected yet.</div>}
          {currentRelationships.map((rel) => {
            const p = profileMap.get(rel.person_email);
            return <div key={rel.id} className="border border-black/8 rounded-xl p-4 flex items-center gap-4">
              <div className="w-11 h-11 rounded-full bg-black/5 overflow-hidden flex items-center justify-center shrink-0">{p?.headshot ? <img src={p.headshot} alt="" className="w-full h-full object-cover" /> : <span className="font-bold text-black/20">{(p?.full_name || rel.person_name || "?")[0]}</span>}</div>
              <div className="flex-1 min-w-0"><div className="flex items-center gap-2 flex-wrap"><p className="font-semibold text-sm">{p?.full_name || rel.person_name || rel.person_email}</p>{rel.is_verified && <Badge className="bg-green-50 text-green-700 border border-green-200 text-[10px]"><ShieldCheck className="w-3 h-3 mr-1" /> Verified</Badge>}</div><p className="text-xs text-black/50">{rel.title} · {RELATIONSHIP_TYPES.find(([v]) => v === rel.relationship_type)?.[1] || rel.relationship_type}</p></div>
              <Button variant="outline" size="sm" className="rounded-full" onClick={() => endRelationship(rel)}>End Role</Button>
            </div>;
          })}
        </div>
      </section>

      {pastRelationships.length > 0 && <section className="mb-10"><h2 className="font-semibold text-lg mb-3">Past Relationships</h2><div className="space-y-2">{pastRelationships.map((rel) => <div key={rel.id} className="border border-black/8 rounded-xl p-4 flex items-center justify-between gap-4"><div><p className="font-medium text-sm">{rel.person_name || profileMap.get(rel.person_email)?.full_name || rel.person_email}</p><p className="text-xs text-black/45">{rel.title} · ended {rel.end_date || "date not set"}</p></div><CheckCircle2 className="w-4 h-4 text-black/25" /></div>)}</div></section>}

      <section className="border-t border-black/10 pt-8">
        <div className="mb-5"><h2 className="font-semibold text-lg">Legacy / Non-Member Team Cards</h2><p className="text-sm text-black/45 mt-1">Use only when the person does not yet have a GAIN member profile. These cards are not part of the professional graph.</p></div>
        <div className="border border-black/10 rounded-xl p-5 mb-6 space-y-4">
          <h3 className="font-semibold text-sm">{editingManual ? "Edit legacy team card" : "Add legacy team card"}</h3>
          <div className="grid grid-cols-2 gap-4"><div><Label>Name *</Label><Input value={manualForm.name} onChange={(e) => setManualForm({ ...manualForm, name: e.target.value })} className="mt-1" /></div><div><Label>Title</Label><Input value={manualForm.title} onChange={(e) => setManualForm({ ...manualForm, title: e.target.value })} className="mt-1" /></div></div>
          <div><Label>Bio</Label><Textarea value={manualForm.bio} onChange={(e) => setManualForm({ ...manualForm, bio: e.target.value })} rows={3} className="mt-1" /></div>
          <div className="grid grid-cols-2 gap-4"><div><Label>Pronouns</Label><Input value={manualForm.pronouns} onChange={(e) => setManualForm({ ...manualForm, pronouns: e.target.value })} className="mt-1" /></div><div><Label>LinkedIn URL</Label><Input value={manualForm.linkedin_url} onChange={(e) => setManualForm({ ...manualForm, linkedin_url: e.target.value })} className="mt-1" /></div></div>
          <div><Label>Headshot</Label><Input type="file" accept="image/*" onChange={uploadManualHeadshot} className="mt-1" /></div>
          <div className="flex gap-4"><label className="flex items-center gap-2 text-sm"><Checkbox checked={manualForm.is_leadership} onCheckedChange={(v) => setManualForm({ ...manualForm, is_leadership: !!v })} /> Leadership</label><label className="flex items-center gap-2 text-sm"><Checkbox checked={manualForm.is_public} onCheckedChange={(v) => setManualForm({ ...manualForm, is_public: !!v })} /> Public</label></div>
          <div className="flex gap-2"><Button onClick={saveManual} variant="outline" className="rounded-full"><Save className="w-4 h-4 mr-2" />{editingManual ? "Update Card" : "Add Card"}</Button>{editingManual && <Button variant="ghost" onClick={() => { setEditingManual(null); setManualForm(EMPTY_MANUAL); }}>Cancel</Button>}</div>
        </div>
        <div className="space-y-3">{manualMembers.map((m) => <div key={m.id} className="border border-black/8 rounded-xl p-4 flex items-center gap-4"><div className="w-10 h-10 rounded-full bg-black/5 overflow-hidden flex items-center justify-center">{m.headshot ? <img src={m.headshot} alt="" className="w-full h-full object-cover" /> : <span className="font-bold text-black/15">{m.name?.[0]}</span>}</div><div className="flex-1"><p className="font-semibold text-sm">{m.name}</p><p className="text-xs text-black/40">{m.title}</p></div><Button variant="ghost" size="sm" onClick={() => editManual(m)}>Edit</Button><Button variant="ghost" size="icon" onClick={() => deleteManual(m.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button></div>)}</div>
      </section>
    </div>
  );
}

function UsersIcon() {
  return <><Building2 className="w-4 h-4" /> Professional Graph</>;
}
