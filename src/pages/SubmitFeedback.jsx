import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Bug, Lightbulb, MessageSquare } from "lucide-react";
import PageMeta from "../components/shared/PageMeta";

export default function SubmitFeedback() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({
    feedback_type: "bug",
    title: "",
    description: "",
    page_url: window.location.href || "",
  });
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    base44.auth.isAuthenticated().then((auth) => {
      if (auth) {
        base44.auth.me().then(setUser);
      }
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description) {
      toast.error("Please fill out the title and description.");
      return;
    }

    setSaving(true);
    try {
      await base44.entities.SiteFeedback.create({
        user_email: user?.email || "anonymous",
        user_name: user?.full_name || "Anonymous",
        feedback_type: form.feedback_type,
        title: form.title,
        description: form.description,
        page_url: form.page_url,
        source: "form",
      });
      toast.success("Thank you for your feedback!");
      setForm({ feedback_type: "bug", title: "", description: "", page_url: "" });
      navigate(createPageUrl("Home"));
    } catch (error) {
      toast.error("Failed to submit feedback.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageMeta title="Submit Feedback" />
      <div className="min-h-screen bg-black/5 py-12 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-4">Beta Feedback</h1>
            <p className="text-black/60">Help us improve the platform by reporting bugs or sharing your suggestions.</p>
          </div>

          <div className="bg-white border border-black/10 rounded-2xl p-6 md:p-8 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label className="text-base font-bold">Type of Feedback</Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, feedback_type: "bug" })}
                    className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                      form.feedback_type === "bug" 
                        ? "border-red-500 bg-red-50 text-red-700" 
                        : "border-black/10 hover:border-black/20 text-black/60"
                    }`}
                  >
                    <Bug className="w-6 h-6" />
                    <span className="font-semibold text-sm">Report a Bug</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, feedback_type: "suggestion" })}
                    className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                      form.feedback_type === "suggestion" 
                        ? "border-amber-500 bg-amber-50 text-amber-700" 
                        : "border-black/10 hover:border-black/20 text-black/60"
                    }`}
                  >
                    <Lightbulb className="w-6 h-6" />
                    <span className="font-semibold text-sm">Feature Suggestion</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, feedback_type: "general" })}
                    className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all ${
                      form.feedback_type === "general" 
                        ? "border-blue-500 bg-blue-50 text-blue-700" 
                        : "border-black/10 hover:border-black/20 text-black/60"
                    }`}
                  >
                    <MessageSquare className="w-6 h-6" />
                    <span className="font-semibold text-sm">General Feedback</span>
                  </button>
                </div>
              </div>

              <div>
                <Label className="font-bold">Short Title *</Label>
                <Input 
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder={form.feedback_type === "bug" ? "e.g. Button on profile page doesn't work" : "e.g. Add dark mode"}
                  className="mt-1 rounded-xl"
                />
              </div>

              <div>
                <Label className="font-bold">Details *</Label>
                <Textarea 
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder={form.feedback_type === "bug" ? "What happened? How can we reproduce it?" : "Tell us more about your idea..."}
                  className="mt-1 min-h-[120px] rounded-xl"
                />
              </div>

              <div>
                <Label className="font-bold">Page URL (Optional)</Label>
                <Input 
                  value={form.page_url}
                  onChange={(e) => setForm({ ...form, page_url: e.target.value })}
                  placeholder="https://..."
                  className="mt-1 rounded-xl"
                />
                <p className="text-xs text-black/40 mt-1.5">If this relates to a specific page, paste the link here.</p>
              </div>

              <div className="pt-4 flex justify-end">
                <Button type="submit" disabled={saving} className="bg-black text-white hover:bg-black/80 px-8 rounded-full h-12 font-bold w-full sm:w-auto">
                  {saving ? "Submitting..." : "Submit Feedback"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}