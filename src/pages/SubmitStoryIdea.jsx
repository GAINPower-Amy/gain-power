import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const PUBLICATIONS = [
  { value: "gainpower", label: "GAIN Power" },
  { value: "democracyuniversity", label: "Democracy University" },
  { value: "consultantclass", label: "Consultant Class" },
  { value: "rootscamp", label: "RootsCamp" },
  { value: "jobsthatareleft", label: "Jobs That Are Left" },
  { value: "not_sure", label: "Not sure — help me place it" },
];

const FORMATS = [
  { value: "essay", label: "Essay / opinion" },
  { value: "reported", label: "Reported piece" },
  { value: "interview", label: "Interview" },
  { value: "q_and_a", label: "Q&A" },
  { value: "listicle", label: "List / how-to" },
  { value: "series", label: "Multi-part series" },
  { value: "other", label: "Something else" },
];

const EMPTY = {
  name: "",
  email: "",
  publication: "not_sure",
  headline: "",
  pitch: "",
  why_now: "",
  format: "essay",
  writing_links: "",
  bio: "",
};

export default function SubmitStoryIdea() {
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    base44.auth
      .me()
      .then((user) =>
        setForm((f) => ({
          ...f,
          name: f.name || user.full_name || "",
          email: f.email || user.email || "",
        }))
      )
      .catch(() => {});
  }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || !form.email.trim() || !form.pitch.trim()) {
      setError("Please add your name, email, and the pitch.");
      return;
    }
    setSubmitting(true);
    try {
      const response = await base44.functions.invoke("submitStoryPitch", {
        name: form.name.trim(),
        email: form.email.trim(),
        publication: form.publication,
        headline: form.headline.trim(),
        pitch: form.pitch.trim(),
        why_now: form.why_now.trim(),
        format: form.format,
        writing_links: form.writing_links.trim(),
        bio: form.bio.trim(),
        company: form.company || "",
      });
      const data = response?.data || response;
      if (!data?.success) throw new Error(data?.error || "Something went wrong. Please try again.");
      setSubmitted(true);
    } catch (err) {
      setError(err?.message || "Something went wrong. Please try again.");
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
        <h1 className="text-2xl font-black uppercase tracking-tight mb-2">Pitch received</h1>
        <p className="text-black/50 text-sm leading-relaxed mb-8">
          Thank you. Our editors read every pitch, and we'll be in touch at the email you
          gave us if it's a fit for one of our newsletters.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/writing">
            <Button className="bg-black text-white rounded-full px-8">Back to Writing</Button>
          </Link>
          <Button
            variant="outline"
            className="rounded-full px-8"
            onClick={() => {
              setSubmitted(false);
              setForm(EMPTY);
            }}
          >
            Send another pitch
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <Link
        to="/writing"
        className="inline-flex items-center gap-1.5 text-xs text-black/40 hover:text-black mb-8 uppercase tracking-wider font-semibold"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Writing
      </Link>
      <h1 className="text-3xl font-black uppercase tracking-tight mb-2">Submit a Story Idea</h1>
      <p className="text-black/50 mb-8">
        Have a piece in you? Pitch the GAIN Power newsletters. Tell us what you want to write,
        why it matters now, and where it belongs. Ideas range from opinion and reported pieces
        to interviews and how-tos.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Your name *</label>
            <input
              required
              value={form.name}
              onChange={set("name")}
              className="w-full border border-black/15 rounded-xl px-4 py-2"
              placeholder="Your name"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Email *</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={set("email")}
              className="w-full border border-black/15 rounded-xl px-4 py-2"
              placeholder="you@example.com"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Newsletter</label>
            <select
              value={form.publication}
              onChange={set("publication")}
              className="w-full border border-black/15 rounded-xl px-4 py-2 bg-white"
            >
              {PUBLICATIONS.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Format</label>
            <select
              value={form.format}
              onChange={set("format")}
              className="w-full border border-black/15 rounded-xl px-4 py-2 bg-white"
            >
              {FORMATS.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Working headline</label>
          <input
            value={form.headline}
            onChange={set("headline")}
            className="w-full border border-black/15 rounded-xl px-4 py-2"
            placeholder="e.g. What 2026 Field Programs Got Right"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">The pitch *</label>
          <textarea
            required
            rows={6}
            value={form.pitch}
            onChange={set("pitch")}
            className="w-full border border-black/15 rounded-xl px-4 py-3"
            placeholder="What is the piece about? What's the argument or the story, and how would you tell it in 800–1,200 words?"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Why now, and why you</label>
          <textarea
            rows={3}
            value={form.why_now}
            onChange={set("why_now")}
            className="w-full border border-black/15 rounded-xl px-4 py-3"
            placeholder="What makes this timely, and what puts you in a position to write it?"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Links to your writing</label>
          <input
            value={form.writing_links}
            onChange={set("writing_links")}
            className="w-full border border-black/15 rounded-xl px-4 py-2"
            placeholder="Articles, Substacks, LinkedIn posts — anything that shows your voice"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Short bio</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={set("bio")}
            className="w-full border border-black/15 rounded-xl px-4 py-3"
            placeholder="A couple of sentences on your work and credentials."
          />
        </div>

        {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

        <Button
          type="submit"
          disabled={submitting}
          className="w-full py-6 text-lg rounded-xl bg-black text-white hover:bg-black/80"
        >
          {submitting ? "Sending…" : "Send Pitch"}
        </Button>
        <p className="text-xs text-black/40 text-center">
          Pitches are read by GAIN Power editors. We can't respond to every idea, but every
          pitch gets a look.
        </p>
      </form>
    </div>
  );
}