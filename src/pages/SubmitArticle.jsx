import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { Upload, CheckCircle2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const CATEGORIES = [
  { value: "organizing", label: "Organizing" },
  { value: "tech", label: "Tech" },
  { value: "leadership", label: "Leadership" },
  { value: "fundraising", label: "Fundraising" },
  { value: "field", label: "Field" },
  { value: "strategy", label: "Strategy" },
  { value: "communications", label: "Communications" },
  { value: "general", label: "General" },
];

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike", "blockquote"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link", "image"],
    ["clean"],
  ],
};

const QUILL_FORMATS = [
  "header", "bold", "italic", "underline", "strike", "blockquote",
  "list", "bullet", "link", "image",
];

function slugify(str) {
  return (str || "").toLowerCase().trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export default function SubmitArticle() {
  const [form, setForm] = useState({
    title: "",
    author_name: "",
    author_title: "",
    category: "organizing",
    excerpt: "",
    body: "",
    video_url: "",
    tags: "",
  });
  const [featuredImage, setFeaturedImage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setFeaturedImage(file_url);
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim() || !form.excerpt.trim()) return;
    setSubmitting(true);
    try {
      const user = await base44.auth.me();
      const tags = form.tags.split(",").map((t) => t.trim()).filter(Boolean);
      const wordCount = form.body.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
      await base44.entities.ThoughtLeadership.create({
        title: form.title.trim(),
        slug: slugify(form.title),
        author_email: user.email,
        author_name: form.author_name.trim() || user.full_name,
        author_title: form.author_title.trim(),
        author_headshot: user.headshot || "",
        category: form.category,
        excerpt: form.excerpt.trim(),
        body: form.body,
        featured_image: featuredImage,
        video_url: form.video_url.trim(),
        tags,
        read_time_minutes: Math.max(1, Math.round(wordCount / 220)),
        status: "draft",
      });
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 bg-[#bffa30] rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-8 h-8 text-black" />
        </div>
        <h2 className="text-2xl font-black uppercase tracking-tight mb-2">Submitted for review</h2>
        <p className="text-black/50 text-sm leading-relaxed mb-8">
          Thanks for contributing! Your article is now in the GAIN staff review queue. You'll be notified once it's published and live in Resources.
        </p>
        <div className="flex justify-center gap-3">
          <Link to="/resources">
            <Button className="bg-black text-white rounded-full px-8">Back to Resources</Button>
          </Link>
          <Button variant="outline" className="rounded-full px-8" onClick={() => { setSubmitted(false); setForm({ title: "", author_name: "", author_title: "", category: "organizing", excerpt: "", body: "", video_url: "", tags: "" }); setFeaturedImage(""); }}>
            Submit Another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <Link to="/resources" className="inline-flex items-center gap-1.5 text-xs text-black/40 hover:text-black mb-8 uppercase tracking-wider font-semibold">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Resources
      </Link>
      <h1 className="text-3xl font-black uppercase tracking-tight mb-2">Submit an Article</h1>
      <p className="text-black/50 mb-8">Share career advice, a case study, or thought leadership with the GAIN Power community. Submissions are reviewed by GAIN staff before publishing.</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold mb-2">Title *</label>
          <input required value={form.title} onChange={set("title")} className="w-full border rounded-xl px-4 py-2" placeholder="e.g. Why Relational Organizing Is the Future of Field Programs" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Author Name</label>
            <input value={form.author_name} onChange={set("author_name")} className="w-full border rounded-xl px-4 py-2" placeholder="Your name" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Author Title / Org</label>
            <input value={form.author_title} onChange={set("author_title")} className="w-full border rounded-xl px-4 py-2" placeholder="e.g. Organizing Director, ACME" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Category *</label>
          <select value={form.category} onChange={set("category")} className="w-full border rounded-xl px-4 py-2 bg-white">
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Excerpt *</label>
          <textarea required rows={2} value={form.excerpt} onChange={set("excerpt")} className="w-full border rounded-xl px-4 py-2" placeholder="One or two sentences shown on the card." maxLength={280} />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Article Body *</label>
          <div className="bg-white border rounded-xl overflow-hidden">
            <ReactQuill value={form.body} onChange={(v) => setForm({ ...form, body: v })} theme="snow" modules={QUILL_MODULES} formats={QUILL_FORMATS} placeholder="Write your article here..." />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Featured Image</label>
          <div className="border border-dashed rounded-xl p-4 flex items-center gap-4">
            <Upload className="w-6 h-6 text-black/50" />
            <input type="file" onChange={handleImageUpload} accept="image/*" />
          </div>
          {featuredImage && <img src={featuredImage} alt="preview" className="mt-3 rounded-xl max-h-48 object-cover" />}
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Video URL (optional)</label>
          <input value={form.video_url} onChange={set("video_url")} className="w-full border rounded-xl px-4 py-2" placeholder="YouTube, Vimeo, or mp4 link" />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Tags (comma-separated)</label>
          <input value={form.tags} onChange={set("tags")} className="w-full border rounded-xl px-4 py-2" placeholder="e.g. field, relational, organizing" />
        </div>

        <Button type="submit" disabled={submitting} className="w-full py-6 text-lg rounded-xl bg-black text-white hover:bg-black/80">
          {submitting ? "Submitting..." : "Submit for Review"}
        </Button>
      </form>
    </div>
  );
}