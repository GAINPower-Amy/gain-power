import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Shield, Clock, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const normalize = (value) => String(value || "").trim().toLowerCase();
const getDomain = (value) => {
  if (!value) return "";
  try {
    let url = String(value).trim();
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch { return ""; }
};

export default function ClaimOrgButton({ org, user }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [verifiedEmails, setVerifiedEmails] = useState([]);
  const [myPending, setMyPending] = useState(false);
  const [profileReady, setProfileReady] = useState(null);
  const [form, setForm] = useState({ email: normalize(user?.email), role_title: "", relationship: "", domain_difference_reason: "", supporting_url: "", note: "", authorized_representative_attested: false });
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!user || !org) return;
    (async () => {
      try {
        const reconciled = await base44.functions.invoke("reconcileUserIdentity", {});
        const gainId = reconciled?.data?.identity?.gain_id;
        setProfileReady(Boolean(reconciled?.data?.profile?.onboarding_complete));
        const emails = gainId
          ? await base44.entities.VerifiedEmail.filter({ gain_id: gainId, status: "verified" })
          : [];
        const claims = gainId
          ? await base44.entities.OrganizationClaim.filter({ org_id: org.id, claimant_gain_id: gainId, status: "pending" })
          : [];
        setVerifiedEmails(emails || []);
        setMyPending((claims || []).length > 0);
      } catch {}
    })();
  }, [org?.id, user?.id]);

  const choices = useMemo(() => Array.from(new Set([normalize(user?.email), ...verifiedEmails.map((item) => normalize(item.email))])).filter(Boolean), [user?.email, verifiedEmails]);
  const orgDomain = getDomain(org?.website);
  const selectedDomain = form.email.split("@")[1] || "";
  const domainMatch = !!orgDomain && selectedDomain === orgDomain;

  if (!org || !user || org.claim_status === "approved") return null;
  if (myPending) return <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-3 py-1.5"><Clock className="w-3.5 h-3.5" />Your claim is pending administrator review</div>;

  const submit = async () => {
    setErrorMsg("");
    if (!form.authorized_representative_attested) {
      setErrorMsg("Please confirm that you are authorized to represent this organization.");
      return;
    }
    if (!domainMatch && (!form.relationship.trim() || !form.domain_difference_reason.trim() || !form.supporting_url.trim())) {
      setErrorMsg("Please describe your relationship, explain why your email domain differs, and provide supporting evidence.");
      return;
    }
    setLoading(true);
    try {
      const response = await base44.functions.invoke("submitOrganizationClaim", { org_id: org.id, ...form });
      const data = response.data;
      setMyPending(true);
      setOpen(false);
      toast.success(data.domain_match ? "Claim submitted with a matching verified domain. GAIN Power will review it." : "Manual verification request submitted for GAIN Power review.");
    } catch (error) {
      setErrorMsg(error?.response?.data?.error || error?.message || "We couldn't submit this claim.");
    } finally { setLoading(false); }
  };

  return <>
    <Button
      variant="outline"
      size="sm"
      className="rounded-full border-[#12ccf7] text-[#0e9fc7] hover:bg-[#12ccf7]/10"
      onClick={() => profileReady === false ? navigate('/GettingStarted') : setOpen(true)}
    >
      <Shield className="w-4 h-4 mr-1.5" />{profileReady === false ? "Set Up Profile to Claim" : "Claim This Organization"}
    </Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Verify your connection to {org.org_name}</DialogTitle>
          <DialogDescription>A verified email helps us evaluate your request. Every claim is reviewed by GAIN Power before access is granted.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Verified email</Label>
            <select className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}>
              {choices.map((email) => <option key={email} value={email}>{email}</option>)}
            </select>
            <p className="text-xs text-slate-500">Need another address? Add and verify it in Settings first.</p>
          </div>
          <div className={`rounded-lg border p-3 text-sm ${domainMatch ? "border-green-200 bg-green-50 text-green-800" : "border-amber-200 bg-amber-50 text-amber-800"}`}>
            {domainMatch ? <span className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />Verified email matches {orgDomain}. Admin approval is still required.</span> : <>This email does not match {orgDomain || "an organization website domain"}. You can still request manual verification.</>}
          </div>
          <div className="space-y-2"><Label>Your title or role</Label><Input value={form.role_title} onChange={(e) => setForm({ ...form, role_title: e.target.value })} placeholder="Founder, staff member, consultant, board member…" /></div>
          {!domainMatch && <>
            <div className="space-y-2"><Label>Relationship to the organization *</Label><Textarea value={form.relationship} onChange={(e) => setForm({ ...form, relationship: e.target.value })} placeholder="Describe how you represent or work with this organization." /></div>
            <div className="space-y-2"><Label>Why does your email domain differ? *</Label><Textarea value={form.domain_difference_reason} onChange={(e) => setForm({ ...form, domain_difference_reason: e.target.value })} placeholder="For example: you manage several affiliated organizations from one primary company email." /></div>
          </>}
          <div className="space-y-2"><Label>Supporting link {domainMatch ? "(optional)" : "*"}</Label><Input type="url" value={form.supporting_url} onChange={(e) => setForm({ ...form, supporting_url: e.target.value })} placeholder="Staff page, LinkedIn profile, or other evidence" /></div>
          <label className="flex items-start gap-2.5 rounded-lg border border-black/10 bg-black/[0.02] p-3 text-sm cursor-pointer">
            <input type="checkbox" checked={form.authorized_representative_attested} onChange={(e) => setForm({ ...form, authorized_representative_attested: e.target.checked })} className="mt-0.5" />
            <span>I confirm that I am a legal owner, officer, employee, or other authorized representative of this organization and that I am authorized to request management access to this page.</span>
          </label>
          <p className="text-xs text-slate-500">A matching verified email domain is preferred evidence, but every claim still requires GAIN Power administrator approval.</p>
          <div className="space-y-2"><Label>Note for GAIN Power (optional)</Label><Textarea value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></div>
          {errorMsg && <p className="text-red-600 text-sm">{errorMsg}</p>}
        </div>
        <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit} disabled={loading}>{loading ? "Submitting…" : "Submit for Admin Review"}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  </>;
}