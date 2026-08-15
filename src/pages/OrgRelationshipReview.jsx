import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft, CheckCircle2, Clock3, ShieldCheck, Users, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const TYPE_LABELS = {
  employee: "Staff / Employee",
  founder: "Founder / Co-Founder",
  owner: "Owner",
  consultant: "Consultant",
  board_member: "Board Member",
  advisor: "Advisor",
  intern: "Intern",
  fellow: "Fellow",
  volunteer: "Volunteer",
  former_employee: "Former Staff / Employee",
  other: "Other",
};

function dateLabel(value) {
  if (!value) return null;
  const d = new Date(`${value}T00:00:00`);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString(undefined, { month: "short", year: "numeric" });
}

export default function OrgRelationshipReview() {
  const params = new URLSearchParams(window.location.search);
  const orgId = params.get("org_id");
  const qc = useQueryClient();
  const [user, setUser] = useState(null);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      setUser(await base44.auth.me());
    })();
  }, []);

  const { data: memberships = [], isLoading: membershipLoading } = useQuery({
    queryKey: ["relationship-review-membership", orgId, user?.email],
    queryFn: () => base44.entities.OrgMembership.filter({ org_id: orgId, user_email: user.email }),
    enabled: !!orgId && !!user,
  });
  const membership = memberships[0];
  const canManage = user?.role === "admin" || membership?.org_role === "owner" || membership?.org_role === "admin";

  const { data: org } = useQuery({
    queryKey: ["relationship-review-org", orgId],
    queryFn: async () => (await base44.entities.Organization.filter({ id: orgId }))[0],
    enabled: !!orgId && !!canManage,
  });

  const { data: relationships = [], isLoading } = useQuery({
    queryKey: ["org-relationship-review", orgId],
    queryFn: () => base44.entities.PersonOrganizationRelationship.filter({ org_id: orgId }, "-is_current", 300),
    enabled: !!orgId && !!canManage,
  });

  const emails = useMemo(() => [...new Set(relationships.map((r) => r.person_email).filter(Boolean))], [relationships]);
  const { data: profiles = [] } = useQuery({
    queryKey: ["relationship-review-profiles", emails.join(",")],
    queryFn: () => emails.length ? base44.entities.MemberProfile.filter({ user_email: { $in: emails }, status: "approved" }, null, 300) : [],
    enabled: emails.length > 0 && !!canManage,
  });
  const profileMap = new Map(profiles.map((p) => [p.user_email, p]));

  const setVerified = async (rel, value) => {
    try {
      await base44.entities.PersonOrganizationRelationship.update(rel.id, { is_verified: value });
      qc.invalidateQueries({ queryKey: ["org-relationship-review", orgId] });
      qc.invalidateQueries({ queryKey: ["person-org-relationships", orgId] });
      toast.success(value ? "Relationship verified" : "Verification removed");
    } catch (e) {
      toast.error(e?.response?.data?.error || e?.message || "Could not update relationship");
    }
  };

  if (!orgId) return <div className="max-w-3xl mx-auto p-10 text-center text-black/50">Choose an organization first.</div>;
  if (!user || membershipLoading) return <div className="min-h-[50vh] flex items-center justify-center"><div className="w-7 h-7 border-2 border-black/20 border-t-black rounded-full animate-spin" /></div>;
  if (!canManage) return <div className="max-w-3xl mx-auto p-10 text-center text-black/50">Only organization owners and admins can verify team relationships.</div>;

  const pending = relationships.filter((r) => !r.is_verified);
  const verified = relationships.filter((r) => r.is_verified);

  const RelationshipCard = ({ rel }) => {
    const profile = profileMap.get(rel.person_email);
    return (
      <div className="border border-black/10 rounded-2xl p-5 flex flex-col sm:flex-row gap-4 sm:items-center">
        <div className="w-12 h-12 rounded-full bg-black/5 overflow-hidden flex items-center justify-center shrink-0">
          {profile?.headshot ? <img src={profile.headshot} alt="" className="w-full h-full object-cover" /> : <span className="font-bold text-black/20">{(profile?.full_name || rel.person_name || "?")[0]}</span>}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold">{profile?.full_name || rel.person_name || rel.person_email}</p>
            {rel.is_verified ? <Badge className="bg-green-50 text-green-700 border border-green-200"><ShieldCheck className="w-3 h-3 mr-1" /> Verified</Badge> : <Badge variant="outline"><Clock3 className="w-3 h-3 mr-1" /> Needs review</Badge>}
            {rel.is_current && <Badge className="bg-[#bffa30]/25 text-green-900 border-0">Current</Badge>}
          </div>
          <p className="text-sm text-black/60 mt-1">{rel.title} · {TYPE_LABELS[rel.relationship_type] || rel.relationship_type}</p>
          <p className="text-xs text-black/40 mt-1">{dateLabel(rel.start_date) || "Start date not set"} – {rel.is_current ? "Present" : (dateLabel(rel.end_date) || "End date not set")}</p>
          <p className="text-xs text-black/35 mt-1">Submitted by {rel.source?.replace(/_/g, " ") || "member"}</p>
        </div>
        <div className="flex gap-2 shrink-0">
          {!rel.is_verified ? (
            <Button onClick={() => setVerified(rel, true)} size="sm" className="rounded-full bg-black text-white"><CheckCircle2 className="w-4 h-4 mr-1.5" /> Verify</Button>
          ) : (
            <Button onClick={() => setVerified(rel, false)} variant="outline" size="sm" className="rounded-full"><XCircle className="w-4 h-4 mr-1.5" /> Remove verification</Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link to={createPageUrl("OrgDashboard")} className="inline-flex items-center gap-1.5 text-sm text-black/45 hover:text-black mb-6"><ArrowLeft className="w-4 h-4" /> Back to organizations</Link>
      <div className="flex items-start justify-between gap-4 flex-wrap mb-8">
        <div>
          <div className="flex items-center gap-2 text-[#144fd9] text-sm font-semibold mb-2"><Users className="w-4 h-4" /> Professional Graph</div>
          <h1 className="text-3xl font-bold tracking-tight">Verify people connected to {org?.org_name || "your organization"}</h1>
          <p className="text-black/50 mt-2 max-w-2xl">Members can list their own professional relationships. Verification confirms the relationship from the organization side and allows current roles to appear on your official Team view.</p>
        </div>
      </div>

      {isLoading ? <div className="text-black/40">Loading relationships…</div> : (
        <div className="space-y-9">
          <section>
            <div className="flex items-center justify-between mb-3"><h2 className="font-semibold text-lg">Needs Review</h2><Badge variant="outline">{pending.length}</Badge></div>
            <div className="space-y-3">{pending.length ? pending.map((rel) => <RelationshipCard key={rel.id} rel={rel} />) : <div className="border border-dashed border-black/15 rounded-2xl p-8 text-center text-sm text-black/40">No relationships waiting for verification.</div>}</div>
          </section>
          <section>
            <div className="flex items-center justify-between mb-3"><h2 className="font-semibold text-lg">Verified Relationships</h2><Badge variant="outline">{verified.length}</Badge></div>
            <div className="space-y-3">{verified.length ? verified.map((rel) => <RelationshipCard key={rel.id} rel={rel} />) : <div className="border border-dashed border-black/15 rounded-2xl p-8 text-center text-sm text-black/40">No verified relationships yet.</div>}</div>
          </section>
        </div>
      )}
    </div>
  );
}
