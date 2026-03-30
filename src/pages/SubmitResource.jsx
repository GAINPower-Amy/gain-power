import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { GraduationCap, CheckCircle2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const CATEGORIES = [
  { value: "strategy", label: "Strategy" },
  { value: "tech", label: "Tech" },
  { value: "fundraising", label: "Fundraising" },
  { value: "field", label: "Field & Organizing" },
  { value: "creative", label: "Creative & Media" },
  { value: "hiring", label: "Hiring" },
  { value: "research", label: "Research" },
  { value: "general", label: "General" },
];

const FORMATS = [
  { value: "video", label: "Video" },
  { value: "webinar", label: "Webinar" },
  { value: "course", label: "Course" },
  { value: "workshop", label: "Workshop" },
  { value: "certification", label: "Certification" },
  { value: "article", label: "Article" },
];

const COSTS = [
  { value: "free", label: "Free" },
  { value: "paid", label: "Costs Money" },
  { value: "scholarship_available", label: "Costs Money (Scholarships Available)" },
];

export default function SubmitResource() {
  const [form, setForm] = useState({
    title: "", description: "", provider: "", url: "",
    category: "", format: "", cost_model: "", duration: "",
    submitter_name: "", submitter_email: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await base44.entities.Training.create({ ...form, status: "pending_approval" });
    setSubmitted(true);
    setLoading(false);
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 bg-[#bffa30] rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-8 h-8 text-black" />
        </div>
        <h2 className="text-2xl font-black uppercase tracking-tight mb-2">Thanks for submitting!</h2>
        <p className="text-black/50 text-sm leading-relaxed">
          Your resource has been received and will be reviewed by our team. We'll add it to the directory once approved.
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
        <div className="w-10 h-10 bg-[#bffa30] rounded-xl flex items-center justify-center">
          <GraduationCap className="w-5 h-5 text-black" />
        </div>
        <h1 className="text-2xl font-black uppercase tracking-tight">Submit a Resource</h1>
      </div>
      <p className="text-black/50 text-sm mb-8">
        Know a great training, course, or tool for democracy professionals? Share it and our team will review it for inclusion in the directory.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Submitter info */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">Your Name *</label>
            <input required value={form.submitter_name} onChange={(e) => set("submitter_name", e.target.value)}
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">Your Email *</label>
            <input required type="email" value={form.submitter_email} onChange={(e) => set("submitter_email", e.target.value)}
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
          </div>
        </div>

        <div className="border-t border-black/5 pt-5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">Resource Title *</label>
          <input required value={form.title} onChange={(e) => set("title", e.target.value)}
            className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">Description *</label>
          <textarea required value={form.description} onChange={(e) => set("description", e.target.value)} rows={4}
            className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30 resize-none" />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">Provider / Organization</label>
            <input value={form.provider} onChange={(e) => set("provider", e.target.value)}
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">URL / Link</label>
            <input type="url" value={form.url} onChange={(e) => set("url", e.target.value)} placeholder="https://"
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">Category</label>
            <select value={form.category} onChange={(e) => set("category", e.target.value)}
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30 bg-white">
              <option value="">Select…</option>
              {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">Format</label>
            <select value={form.format} onChange={(e) => set("format", e.target.value)}
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30 bg-white">
              <option value="">Select…</option>
              {FORMATS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">Cost for Attendees</label>
            <select value={form.cost_model} onChange={(e) => set("cost_model", e.target.value)}
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30 bg-white">
              <option value="">Select…</option>
              {COSTS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1.5">Duration (optional)</label>
          <input value={form.duration} onChange={(e) => set("duration", e.target.value)} placeholder="e.g. 2 hours, Self-paced"
            className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
        </div>

        <div className="pt-4">
          <Button type="submit" disabled={loading}
            className="w-full bg-black text-white rounded-full py-3 text-sm font-bold uppercase tracking-wider hover:bg-black/80">
            {loading ? "Submitting…" : "Submit for Review"}
          </Button>
        </div>
      </form>
    </div>
  );
}