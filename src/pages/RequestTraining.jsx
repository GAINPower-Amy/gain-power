import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Lightbulb, CheckCircle2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const CATEGORIES = [
  { value: "strategy", label: "Strategy & Campaigns" },
  { value: "tech", label: "Tech & Data" },
  { value: "fundraising", label: "Fundraising" },
  { value: "field", label: "Field & Organizing" },
  { value: "creative", label: "Creative & Media" },
  { value: "hiring", label: "Hiring & HR" },
  { value: "research", label: "Research & Analytics" },
  { value: "general", label: "General / Other" },
];

const FORMATS = [
  { value: "webinar", label: "Webinar (online, live)" },
  { value: "workshop", label: "Workshop (hands-on)" },
  { value: "course", label: "Self-paced Course" },
  { value: "in_person", label: "In-Person Training" },
  { value: "any", label: "No preference" },
];

const PROGRAM_TYPES = [
  { value: "training", label: "Skills Training" },
  { value: "mentorship", label: "Mentorship Program" },
  { value: "workshop", label: "Workshop / Bootcamp" },
  { value: "certification", label: "Certification Program" },
  { value: "other", label: "Other" },
];

const URGENCY = [
  { value: "asap", label: "As soon as possible" },
  { value: "this_quarter", label: "This quarter" },
  { value: "this_year", label: "This year" },
  { value: "no_rush", label: "No rush — just a suggestion" },
];

export default function RequestTraining() {
  const [form, setForm] = useState({
    requester_name: "", requester_email: "", topic: "", description: "",
    category: "", format_preference: "any", program_type: "training", urgency: "this_quarter",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    base44.auth.me().then((me) => {
      if (me) setForm((f) => ({ ...f, requester_name: me.full_name || "", requester_email: me.email || "" }));
    }).catch(() => {});
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await base44.entities.TrainingRequest.create({ ...form, status: "new" });
    setSubmitted(true);
    setLoading(false);
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 bg-[#bffa30] rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-8 h-8 text-black" />
        </div>
        <h2 className="text-2xl font-black uppercase tracking-tight mb-2">Request received!</h2>
        <p className="text-black/50 text-sm leading-relaxed">
          Thanks for letting us know what you'd like to learn. We'll review your request and factor it into our programming decisions.
        </p>
        <Link to={createPageUrl("Resources")} className="mt-8 inline-block">
          <Button className="bg-black text-white rounded-full px-8">Browse Resources</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <Link to={createPageUrl("Resources")} className="inline-flex items-center gap-1.5 text-xs text-black/40 hover:text-black mb-8 uppercase tracking-wider font-semibold">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Resources
      </Link>

      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 bg-[#12ccf7] rounded-xl flex items-center justify-center">
          <Lightbulb className="w-5 h-5 text-black" />
        </div>
        <h1 className="text-2xl font-black uppercase tracking-tight">Request a Training</h1>
      </div>
      <p className="text-black/50 text-sm mb-8">
        Don't see what you're looking for? Tell us what skills, programs, or trainings would be most valuable to you — we use these requests to shape our programming.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">Your Name *</label>
            <input required value={form.requester_name} onChange={(e) => set("requester_name", e.target.value)}
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">Your Email *</label>
            <input required type="email" value={form.requester_email} onChange={(e) => set("requester_email", e.target.value)}
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">What do you want to learn? *</label>
          <input required value={form.topic} onChange={(e) => set("topic", e.target.value)}
            placeholder="e.g. Digital advertising for ballot measures, Volunteer management tools…"
            className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">Tell us more (optional)</label>
          <textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={3}
            placeholder="Any additional context about your goals or current skill level…"
            className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30 resize-none" />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">Skill Category</label>
            <select value={form.category} onChange={(e) => set("category", e.target.value)}
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30 bg-white">
              <option value="">Select…</option>
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">Program Type</label>
            <select value={form.program_type} onChange={(e) => set("program_type", e.target.value)}
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30 bg-white">
              {PROGRAM_TYPES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">Preferred Format</label>
            <select value={form.format_preference} onChange={(e) => set("format_preference", e.target.value)}
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30 bg-white">
              {FORMATS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">Timing</label>
            <select value={form.urgency} onChange={(e) => set("urgency", e.target.value)}
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30 bg-white">
              {URGENCY.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
            </select>
          </div>
        </div>

        <div className="pt-4">
          <Button type="submit" disabled={loading}
            className="w-full bg-black text-white rounded-full py-3 text-sm font-bold uppercase tracking-wider hover:bg-black/80">
            {loading ? "Submitting…" : "Submit Request"}
          </Button>
        </div>
      </form>
    </div>
  );
}