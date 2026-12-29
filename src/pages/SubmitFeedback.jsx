import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import PageMeta from "../components/shared/PageMeta";

const TYPES = [
  ["bug", "Report a bug"],
  ["suggestion", "Suggest something"],
  ["general", "Share a comment"],
];

const COPY = {
  bug: { title: "What went wrong?", titleHint: "Save button on my profile does nothing", detail: "What happened, and what did you expect?" },
  suggestion: { title: "What would you like?", titleHint: "Filter jobs by salary", detail: "How would it help you?" },
  general: { title: "What is this about?", titleHint: "A short subject", detail: "Tell us more" },
};

const MAX_FILE = 10 * 1024 * 1024;

export default function SubmitFeedback() {
  const { state } = useLocation();
  const { user } = useAuth();
  const [form, setForm] = useState({
    feedback_type: COPY[state?.type] ? state.type : "bug",
    title: "",
    description: "",
    page_url: state?.from && state.from.toLowerCase() !== "/submitfeedback" ? state.from : "",
    name: "",
    email: "",
    company: "",
  });
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const copy = COPY[form.feedback_type];
  const isBug = form.feedback_type === "bug";

  const pickFile = (e) => {
    const next = e.target.files?.[0] || null;
    const ok = !next || (/^image\/(png|jpeg|webp|gif)$/.test(next.type) && next.size <= MAX_FILE);
    setError(ok ? "" : "Use a PNG, JPG, WebP or GIF under 10 MB.");
    if (!ok) e.target.value = "";
    setFile(ok ? next : null);
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      let screenshot_uri = "";
      if (user && isBug && file) {
        const upload = await base44.integrations.Core.UploadPrivateFile({ file });
        screenshot_uri = upload.file_uri;
        await base44.functions.invoke("registerPrivateUpload", { file_uri: screenshot_uri });
      }
      await base44.functions.invoke("submitFeedback", {
        ...form,
        screenshot_uri,
        device_info: isBug ? `${window.innerWidth}x${window.innerHeight}, ${navigator.userAgent}`.slice(0, 300) : "",
      });
      setSent(true);
    } catch (err) {
      setError(err?.response?.data?.error || "We could not send that. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const again = () => {
    setForm((f) => ({ ...f, title: "", description: "" }));
    setFile(null);
    setSent(false);
  };

  return (
    <>
      <PageMeta title="Report a bug or share feedback" />
      <div className="min-h-screen bg-white py-12 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto">
          <h1 className="font-display text-4xl md:text-5xl uppercase leading-tight mb-3">Report a bug or share feedback</h1>
          {sent ? (
            <div role="status" className="mt-8 border border-black/15 rounded-2xl p-6 md:p-8">
              <h2 className="text-xl font-semibold">Thank you. The GAIN Power team has it.</h2>
              <p className="mt-2 text-black/70">We may email you if we have a question.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button type="button" onClick={again} className="rounded-full h-11 px-6 bg-[#12ccf7] text-black hover:bg-[#12ccf7]/80 font-semibold">Send another</Button>
                <Button asChild variant="outline" className="rounded-full h-11 px-6 border-black"><Link to={safeReturn(state?.from)}>Go back</Link></Button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-8 space-y-6">
              <fieldset>
                <legend className="font-semibold mb-2">What would you like to do?</legend>
                <div className="flex flex-wrap gap-2">
                  {TYPES.map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={form.feedback_type === value}
                      onClick={() => setForm((f) => ({ ...f, feedback_type: value }))}
                      className={`min-h-[44px] px-5 rounded-full border border-black font-medium text-sm ${form.feedback_type === value ? "bg-black text-white" : "bg-white text-black hover:bg-black/5"}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div>
                <Label htmlFor="fb-title" className="font-semibold">{copy.title}</Label>
                <Input id="fb-title" required maxLength={200} value={form.title} onChange={set("title")} placeholder={copy.titleHint} className="mt-1 h-11" />
              </div>
              <div>
                <Label htmlFor="fb-detail" className="font-semibold">{copy.detail}</Label>
                <Textarea id="fb-detail" required maxLength={5000} value={form.description} onChange={set("description")} className="mt-1 min-h-[140px]" />
              </div>
              <div>
                <Label htmlFor="fb-page" className="font-semibold">Which page? (optional)</Label>
                <Input id="fb-page" maxLength={500} value={form.page_url} onChange={set("page_url")} placeholder="/jobs" className="mt-1 h-11" />
              </div>

              {user && isBug && (
                <div>
                  <Label htmlFor="fb-shot" className="font-semibold">Screenshot (optional)</Label>
                  <Input id="fb-shot" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={pickFile} className="mt-1 h-11" />
                  <p className="mt-1 text-sm text-black/70">Only GAIN Power admins can open it.</p>
                </div>
              )}

              {!user && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fb-email" className="font-semibold">Your email</Label>
                    <Input id="fb-email" type="email" required maxLength={254} autoComplete="email" value={form.email} onChange={set("email")} className="mt-1 h-11" />
                  </div>
                  <div>
                    <Label htmlFor="fb-name" className="font-semibold">Your name (optional)</Label>
                    <Input id="fb-name" maxLength={120} autoComplete="name" value={form.name} onChange={set("name")} className="mt-1 h-11" />
                  </div>
                </div>
              )}

              <div className="hidden" aria-hidden="true">
                <label htmlFor="fb-company">Company</label>
                <input id="fb-company" tabIndex={-1} autoComplete="off" value={form.company} onChange={set("company")} />
              </div>

              {isBug && <p className="text-sm text-black/70">We also send your browser type and screen size to help us find the problem.</p>}
              {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
              <Button type="submit" disabled={saving} className="rounded-full h-12 px-8 bg-[#12ccf7] text-black hover:bg-[#12ccf7]/80 font-semibold w-full sm:w-auto">
                {saving ? "Sending..." : "Send"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}

function safeReturn(from) {
  return typeof from === "string" && /^\/(?![/\\])/.test(from) ? from : "/";
}
