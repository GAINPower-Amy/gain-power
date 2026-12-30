import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Clock, Mail } from "lucide-react";
import ProfilePrivacyVerificationCard from "@/components/account/ProfilePrivacyVerificationCard";

const normalize = (value) => String(value || "").trim().toLowerCase();

export default function UserSettings() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [emails, setEmails] = useState([]);
  const [newEmail, setNewEmail] = useState("");
  const [code, setCode] = useState("");
  const [verifyingEmail, setVerifyingEmail] = useState("");
  const [emailBusy, setEmailBusy] = useState(false);
  const [formData, setFormData] = useState({ full_name: "", phone: "", company: "", notify_new_applicant: true, notify_messages: true, notify_marketing: false });

  useEffect(() => { loadUser(); }, []);

  const loadEmails = async (gainId, accountEmail) => {
    const records = gainId
      ? await base44.entities.VerifiedEmail.filter({ gain_id: gainId }, "-created_date", 50)
      : await base44.entities.VerifiedEmail.filter({ account_email: normalize(accountEmail) }, "-created_date", 50);
    setEmails(records || []);
  };

  const loadUser = async () => {
    try {
      const me = await base44.auth.me();
      setUser(me);
      setFormData({
        full_name: me.full_name || "", phone: me.phone || "", company: me.company || "",
        notify_new_applicant: me.notify_new_applicant ?? true,
        notify_messages: me.notify_messages ?? true, notify_marketing: me.notify_marketing ?? false
      });
      const reconciled = await base44.functions.invoke("reconcileUserIdentity", {});
      const payload = reconciled?.data || reconciled;
      await loadEmails(payload?.identity?.gain_id, me.email);
    } catch { toast.error("Failed to load user data"); }
    finally { setLoading(false); }
  };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await base44.auth.updateMe(formData); toast.success("Settings updated successfully"); }
    catch { toast.error("Failed to update settings"); }
    finally { setSaving(false); }
  };

  const sendCode = async () => {
    const target = normalize(newEmail);
    if (!target || target === normalize(user.email)) return toast.error("Add a secondary email different from your primary address.");
    setEmailBusy(true);
    try {
      const response = await base44.functions.invoke("requestEmailVerification", { email: target });
      if (response.data.already_verified) toast.success("That email is already verified.");
      else { setVerifyingEmail(target); setCode(""); toast.success(`Verification code sent to ${target}`); }
      const reconciled = await base44.functions.invoke("reconcileUserIdentity", {});
      const payload = reconciled?.data || reconciled;
      await loadEmails(payload?.identity?.gain_id, user.email);
    } catch (error) { toast.error(error?.response?.data?.error || "Could not send verification code"); }
    finally { setEmailBusy(false); }
  };

  const confirmCode = async () => {
    setEmailBusy(true);
    try {
      await base44.functions.invoke("confirmEmailVerification", { email: verifyingEmail, code });
      toast.success("Email verified and linked to your GAIN identity.");
      setNewEmail(""); setVerifyingEmail(""); setCode("");
      const reconciled = await base44.functions.invoke("reconcileUserIdentity", {});
      const payload = reconciled?.data || reconciled;
      await loadEmails(payload?.identity?.gain_id, user.email);
    } catch (error) { toast.error(error?.response?.data?.error || "Could not verify that code"); }
    finally { setEmailBusy(false); }
  };

  if (loading) return <div className="p-8 text-center flex items-center justify-center min-h-[50vh]"><div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" /></div>;

  return <div className="max-w-3xl mx-auto p-6 space-y-8">
    <div><h1 className="text-3xl font-bold">Settings</h1><p className="text-slate-500 mt-2">Manage your account, verified identities, and notification preferences.</p></div>

    <form onSubmit={handleSave} className="space-y-8">
      <Card>
        <CardHeader><CardTitle>Account Details</CardTitle><CardDescription>Update your personal information</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2"><Label htmlFor="email">Primary sign-in email</Label><Input id="email" value={user?.email || ""} disabled className="bg-slate-50 text-slate-500 cursor-not-allowed" /><p className="text-xs text-slate-400">This is your current Base44 sign-in address. Verified addresses below are linked to the same permanent GAIN identity, so multiple sign-in accounts can resolve to one profile.</p></div>
          <div className="space-y-2"><Label htmlFor="full_name">Full Name</Label><Input id="full_name" value={formData.full_name} onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} required /></div>
          <div className="space-y-2"><Label htmlFor="phone">Phone Number</Label><Input id="phone" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="+1 (555) 000-0000" /></div>
          <div className="space-y-2"><Label htmlFor="company">Company / Organization</Label><Input id="company" value={formData.company} onChange={(e) => setFormData({ ...formData, company: e.target.value })} placeholder="Where do you work?" /></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Mail className="w-5 h-5" />Verified Email Identities</CardTitle><CardDescription>Add multiple addresses you control. GAIN links verified addresses to one permanent identity and one member profile; verification never grants organization access automatically.</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3 rounded-lg border p-3"><CheckCircle2 className="w-5 h-5 text-green-600" /><div><p className="font-medium text-sm">{user.email}</p><p className="text-xs text-slate-500">Primary account email</p></div></div>
          {emails.map((item) => <div key={item.id} className="flex items-center gap-3 rounded-lg border p-3">
            {item.status === "verified" ? <CheckCircle2 className="w-5 h-5 text-green-600" /> : <Clock className="w-5 h-5 text-amber-600" />}
            <div><p className="font-medium text-sm">{item.email}</p><p className="text-xs text-slate-500 capitalize">{item.status}</p></div>
          </div>)}
          <div className="flex gap-2"><Input type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="another@email.org" /><Button type="button" variant="outline" disabled={emailBusy || !newEmail} onClick={sendCode}>Send Code</Button></div>
          {verifyingEmail && <div className="rounded-lg bg-slate-50 border p-4 space-y-3"><p className="text-sm">Enter the six-digit code sent to <strong>{verifyingEmail}</strong>.</p><div className="flex gap-2"><Input inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="000000" /><Button type="button" disabled={emailBusy || code.length !== 6} onClick={confirmCode}>Verify</Button></div></div>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Notification Preferences</CardTitle><CardDescription>Choose what updates you want to receive via email</CardDescription></CardHeader>
        <CardContent className="space-y-6">
          {[
            ["notify_new_applicant", "New Applicants", "Receive an email when someone applies to your job postings."],
            ["notify_messages", "Direct Messages", "Receive an email when a candidate or connection messages you."],
            ["notify_marketing", "Marketing & Platform Updates", "Receive news, tips, and feature announcements from us."]
          ].map(([key, title, text]) => <div key={key} className="flex items-center justify-between gap-4"><div className="space-y-0.5"><Label>{title}</Label><p className="text-sm text-slate-500">{text}</p></div><Switch checked={formData[key]} onCheckedChange={(checked) => setFormData({ ...formData, [key]: checked })} /></div>)}
        </CardContent>
      </Card>
      <div className="flex justify-end"><Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save Settings"}</Button></div>
    </form>
    <div className="mt-6"><ProfilePrivacyVerificationCard email={user?.email} /></div>
  </div>;
}