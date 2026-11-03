import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { Star, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import MediaUploader from "@/components/spotlights/MediaUploader";

const STORY_TYPES = [
  { value: "found_a_job", label: "🎯 Found a job" },
  { value: "won_a_campaign", label: "🏆 Won a campaign" },
  { value: "used_a_resource", label: "📚 Used a resource" },
  { value: "used_a_training", label: "🎓 Took a training" },
  { value: "election_day_joy", label: "🗳️ Election Day Joy" },
  { value: "other", label: "✨ Something else" },
];

const EMPTY = { submitter_name: "", submitter_email: "", submitter_phone: "", story_type: "", headline: "", story: "" };

export default function SubmitSpotlight() {
  const [form, setForm] = useState(EMPTY);
  const [media, setMedia] = useState([]);
  const [releaseAccepted, setReleaseAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    base44.auth.me()
      .then((me) => {
        if (me) setForm((f) => ({ ...f, submitter_name: me.full_name || "", submitter_email: me.email || "" }));
      })
      .catch(() => {});
  }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (media.length > 0 && !releaseAccepted) {
      setError("Please accept the photo and video release so we're able to share what you send.");
      return;
    }
    setSubmitting(true);
    try {
      const firstImage = media.find((m) => m.type === "image");
      await base44.entities.MemberSpotlight.create({
        ...form,
        media: media.map(({ url, type, name }) => ({ url, type, name })),
        media_release_agreed: releaseAccepted,
        submitter_headshot: firstImage?.url || "",
      });
      setSubmitted(true);
    } catch {
      setError("Something went wrong sending your story. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center mx-auto mb-6">
          <Star className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-black uppercase tracking-tight mb-2">Thanks for sharing!</h2>
        <p className="text-black/60 text-sm leading-relaxed">
          Your story is in for review. Once approved it may be featured on the GAIN Power home page.
        </p>
        <Link to="/" className="mt-8 inline-block">
          <Button className="bg-black text-white rounded-full px-8">Back to Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-black/50 hover:text-black mb-8 uppercase tracking-wider font-semibold">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
      </Link>

      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center shrink-0">
          <Star className="w-5 h-5 text-white" />
        </div>
        <h1 className="text-2xl font-black uppercase tracking-tight">Share Your Story</h1>
      </div>
      <p className="text-black/60 text-sm mb-8">
        Tell us what changed for you. Add photos or video if you have them.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-2">What's it about? *</label>
          <div className="flex flex-wrap gap-2">
            {STORY_TYPES.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => set("story_type", t.value)}
                className={`px-3.5 py-2 rounded-full text-sm border transition-colors ${
                  form.story_type === t.value
                    ? "border-black bg-black text-white"
                    : "border-black/15 text-black/70 hover:border-black/40"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-black/50 mb-1">Name *</label>
            <input
              required
              value={form.submitter_name}
              onChange={(e) => set("submitter_name", e.target.value)}
              className="w-full border border-black/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/40"
            />
          </div>
          <div>
            <label className="block text-xs text-black/50 mb-1">Email *</label>
            <input
              required
              type="email"
              value={form.submitter_email}
              onChange={(e) => set("submitter_email", e.target.value)}
              className="w-full border border-black/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/40"
            />
          </div>
          <div>
            <label className="block text-xs text-black/50 mb-1">Phone *</label>
            <input
              required
              type="tel"
              value={form.submitter_phone}
              onChange={(e) => set("submitter_phone", e.target.value)}
              placeholder="(555) 555-5555"
              className="w-full border border-black/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/40"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-black/50 mb-1">Headline *</label>
          <input
            required
            value={form.headline}
            onChange={(e) => set("headline", e.target.value)}
            placeholder="How I went from volunteer to campaign manager"
            className="w-full border border-black/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/40"
          />
        </div>

        <div>
          <label className="block text-xs text-black/50 mb-1">Your story *</label>
          <textarea
            required
            rows={7}
            value={form.story}
            onChange={(e) => set("story", e.target.value)}
            placeholder="What was the challenge, what did you do, and how did it turn out?"
            className="w-full border border-black/15 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/40 resize-y"
          />
        </div>

        <MediaUploader value={media} onChange={setMedia} />

        <div className="rounded-2xl border border-black/15 bg-black/[0.02] p-4">
          <div className="flex items-start gap-3">
            <Checkbox
              id="media-release"
              checked={releaseAccepted}
              onCheckedChange={(v) => setReleaseAccepted(v === true)}
              className="mt-0.5 border-black/40 data-[state=checked]:bg-black data-[state=checked]:border-black"
            />
            <label htmlFor="media-release" className="text-xs text-black/70 leading-relaxed cursor-pointer">
              <span className="font-semibold text-black">Photo &amp; video release</span>
              {media.length > 0 && <span className="text-red-600"> *</span>} — I took the photos and videos I'm
              sharing, or I have permission from the people who did and from anyone shown in them. I give GAIN
              Power permission to use them on its website, in emails, and on social media alongside my name, and I
              understand I can ask for them to be taken down at any time.
            </label>
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button
          type="submit"
          disabled={submitting || !form.story_type}
          className="w-full bg-black text-white rounded-full py-3 text-sm font-bold uppercase tracking-wider hover:bg-black/80 disabled:opacity-40"
        >
          {submitting ? "Submitting…" : "Submit My Story"}
        </Button>
      </form>
    </div>
  );
}