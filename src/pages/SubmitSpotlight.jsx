import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Star, CheckCircle2, ArrowLeft, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

const STORY_TYPES = [
  { value: "found_a_job", label: "🎯 I found a job through GAIN", desc: "How the network or job board helped you land a role" },
  { value: "won_a_campaign", label: "🏆 I helped win a campaign", desc: "A victory story from the field" },
  { value: "used_a_resource", label: "📚 A resource changed my approach", desc: "How a guide, tool, or article made an impact" },
  { value: "used_a_training", label: "🎓 A training leveled me up", desc: "How a training or workshop improved your skills" },
  { value: "other", label: "✨ Other success story", desc: "Something else worth sharing" },
];

export default function SubmitSpotlight() {
  const [form, setForm] = useState({
    submitter_name: "", submitter_email: "", submitter_title: "",
    story_type: "", headline: "", story: "", outcome: "",
    related_org: "", related_resource: "", quote: "",
  });
  const [headshotFile, setHeadshotFile] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    base44.auth.me().then((me) => {
      if (me) setForm((f) => ({ ...f, submitter_name: me.full_name || "", submitter_email: me.email || "" }));
    }).catch(() => {});
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    let headshot_url = "";
    if (headshotFile) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: headshotFile });
      headshot_url = file_url;
    }
    await base44.entities.MemberSpotlight.create({ ...form, submitter_headshot: headshot_url, status: "pending" });
    setSubmitted(true);
    setLoading(false);
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 bg-[#eb00b0] rounded-full flex items-center justify-center mx-auto mb-6">
          <Star className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-black uppercase tracking-tight mb-2">Thanks for sharing!</h2>
        <p className="text-black/50 text-sm leading-relaxed">
          Your story has been submitted for review. Once approved, it will be featured on the GAIN Power home page to inspire others in the community.
        </p>
        <Link to="/" className="mt-8 inline-block">
          <Button className="bg-black text-white rounded-full px-8">Back to Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-black/40 hover:text-black mb-8 uppercase tracking-wider font-semibold">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
      </Link>

      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 bg-[#eb00b0] rounded-xl flex items-center justify-center">
          <Star className="w-5 h-5 text-white" />
        </div>
        <h1 className="text-2xl font-black uppercase tracking-tight">Share Your Story</h1>
      </div>
      <p className="text-black/50 text-sm mb-8">
        Your wins inspire others. Tell us how GAIN Power helped you land a role, run a winning campaign, or level up your skills — we'll feature the best stories on our home page.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Story type */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-3">What's your story about? *</label>
          <div className="space-y-2">
            {STORY_TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => set("story_type", t.value)}
                className={`w-full flex items-start gap-3 px-4 py-3 rounded-xl border text-left transition-all ${
                  form.story_type === t.value ? "border-black bg-black/[0.03]" : "border-black/10 hover:border-black/20"
                }`}
              >
                <div className="flex-1">
                  <p className="text-sm font-semibold">{t.label}</p>
                  <p className="text-xs text-black/40 mt-0.5">{t.desc}</p>
                </div>
                {form.story_type === t.value && <div className="w-4 h-4 rounded-full bg-black mt-0.5 shrink-0" />}
              </button>
            ))}
          </div>
        </div>

        {/* Personal info */}
        <div className="border-t border-black/5 pt-6">
          <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-3">About You</label>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-black/40 mb-1">Name *</label>
              <input required value={form.submitter_name} onChange={(e) => set("submitter_name", e.target.value)}
                className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
            </div>
            <div>
              <label className="block text-xs text-black/40 mb-1">Email *</label>
              <input required type="email" value={form.submitter_email} onChange={(e) => set("submitter_email", e.target.value)}
                className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
            </div>
            <div>
              <label className="block text-xs text-black/40 mb-1">Title / Role</label>
              <input value={form.submitter_title} onChange={(e) => set("submitter_title", e.target.value)}
                placeholder="e.g. Campaign Manager"
                className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
            </div>
            <div>
              <label className="block text-xs text-black/40 mb-1">Photo (optional)</label>
              <label className="flex items-center gap-2 cursor-pointer border border-black/10 rounded-xl px-4 py-2.5 text-sm text-black/40 hover:border-black/20 transition-colors">
                <Upload className="w-4 h-4" />
                {headshotFile ? headshotFile.name : "Upload headshot"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => setHeadshotFile(e.target.files?.[0] || null)} />
              </label>
            </div>
          </div>
        </div>

        {/* The story */}
        <div className="border-t border-black/5 pt-6 space-y-4">
          <label className="block text-xs font-semibold uppercase tracking-wider text-black/40">Your Story</label>
          <div>
            <label className="block text-xs text-black/40 mb-1">Headline *  <span className="text-black/20">(short & punchy)</span></label>
            <input required value={form.headline} onChange={(e) => set("headline", e.target.value)}
              placeholder='e.g. "How I Went From Volunteer to Campaign Manager in 18 Months"'
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
          </div>
          <div>
            <label className="block text-xs text-black/40 mb-1">Full Story *</label>
            <textarea required value={form.story} onChange={(e) => set("story", e.target.value)} rows={6}
              placeholder="Tell us what happened — the challenge, what you did, and how it turned out…"
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30 resize-none" />
          </div>
          <div>
            <label className="block text-xs text-black/40 mb-1">Key Outcome / Result</label>
            <input value={form.outcome} onChange={(e) => set("outcome", e.target.value)}
              placeholder="e.g. Won by 4 points, Hired 3 people, Raised $50K more"
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
          </div>
          <div>
            <label className="block text-xs text-black/40 mb-1">Pull Quote <span className="text-black/20">(a sentence that captures it all)</span></label>
            <input value={form.quote} onChange={(e) => set("quote", e.target.value)}
              placeholder='"GAIN Power connected me with the right people at the right time."'
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-black/40 mb-1">Organization / Campaign</label>
              <input value={form.related_org} onChange={(e) => set("related_org", e.target.value)}
                className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
            </div>
            <div>
              <label className="block text-xs text-black/40 mb-1">Resource or Training Used</label>
              <input value={form.related_resource} onChange={(e) => set("related_resource", e.target.value)}
                className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
            </div>
          </div>
        </div>

        <div className="pt-2">
          <Button type="submit" disabled={loading || !form.story_type}
            className="w-full bg-black text-white rounded-full py-3 text-sm font-bold uppercase tracking-wider hover:bg-black/80 disabled:opacity-40">
            {loading ? "Submitting…" : "Submit My Story"}
          </Button>
        </div>
      </form>
    </div>
  );
}