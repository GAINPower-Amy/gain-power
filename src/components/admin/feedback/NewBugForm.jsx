import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import ScreenshotField from "@/components/shared/ScreenshotField";
import { uploadScreenshot } from "@/lib/screenshot";
import { PRIORITIES, SITES } from "@/lib/feedbackStatus";

const SELECT = "mt-1 w-full h-11 rounded-lg border border-black/40 bg-white px-3 text-sm";

export default function NewBugForm({ testId, onDone, onCancel }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ title: "", description: "", page_url: "", test_case_id: testId || "", site: "gain_power", priority: "" });
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { priority, ...rest } = form;
      const screenshot_uri = file ? await uploadScreenshot(file) : "";
      await base44.entities.SiteFeedback.create({
        ...rest,
        ...(priority ? { priority } : {}),
        ...(screenshot_uri ? { screenshot_uri } : {}),
        feedback_type: "bug",
        status: "new",
        source: "manual",
        user_email: user.email,
        user_name: user.full_name || "",
        reporter_verified: true,
      });
      toast.success("Bug added");
      onDone();
    } catch (error) {
      toast.error(error?.message || "Could not add the bug");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="mb-6 border border-black rounded-xl p-5 space-y-4">
      <h2 className="text-lg font-semibold">Add a bug</h2>
      <div>
        <label htmlFor="nb-title" className="text-xs font-semibold">What went wrong?</label>
        <Input id="nb-title" required maxLength={200} value={form.title} onChange={set("title")} className="mt-1 h-11" />
      </div>
      <div>
        <label htmlFor="nb-detail" className="text-xs font-semibold">What happened, and what should have happened?</label>
        <Textarea id="nb-detail" required maxLength={5000} value={form.description} onChange={set("description")} className="mt-1" />
      </div>
      <ScreenshotField id="nb-shot" file={file} onChange={setFile} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="nb-page" className="text-xs font-semibold">Page</label>
          <Input id="nb-page" maxLength={500} value={form.page_url} onChange={set("page_url")} placeholder="/jobs" className="mt-1 h-11" />
        </div>
        <div>
          <label htmlFor="nb-test" className="text-xs font-semibold">Test number (if a test failed)</label>
          <Input id="nb-test" maxLength={40} value={form.test_case_id} onChange={set("test_case_id")} className="mt-1 h-11" />
        </div>
        <div>
          <label htmlFor="nb-priority" className="text-xs font-semibold">Priority</label>
          <select id="nb-priority" value={form.priority} onChange={set("priority")} className={SELECT}>
            <option value="">Not set</option>
            {Object.entries(PRIORITIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="nb-site" className="text-xs font-semibold">Site</label>
          <select id="nb-site" value={form.site} onChange={set("site")} className={SELECT}>
            {Object.entries(SITES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={saving} className="rounded-full h-11 px-6 bg-[#12ccf7] text-black hover:bg-[#12ccf7]/80 font-semibold">{saving ? "Adding..." : "Add bug"}</Button>
        <Button type="button" variant="outline" onClick={onCancel} className="rounded-full h-11 px-6 border-black">Cancel</Button>
      </div>
    </form>
  );
}
