import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import moment from "moment";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ShareImageTips from "@/components/shared/ShareImageTips";
import ImageUploadField from "@/components/shared/ImageUploadField";
import ProgramSelect from "@/components/events/ProgramSelect";
import { programSlug } from "@/lib/program";
import { safeUrl } from "@/lib/safeUrl";

const toLocalInput = (value) => (value ? moment(value).format("YYYY-MM-DDTHH:mm") : "");
const toIso = (value) => (value ? new Date(value).toISOString() : undefined);

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "pending_approval", label: "Pending approval" },
  { value: "published", label: "Published" },
  { value: "cancelled", label: "Cancelled" },
];

export default function EventEditDialog({ event, open, onOpenChange, onSaved, canManageStatus = false, canPromote = false }) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(null);

  useEffect(() => {
    if (!open || !event) return;
    setForm({
      title: event.title || "",
      description: event.description || "",
      program: event.program || "",
      event_type: event.event_type || "in_person",
      category: event.category || "networking",
      start_time: toLocalInput(event.start_time),
      end_time: toLocalInput(event.end_time),
      location: event.location || "",
      virtual_link: event.virtual_link || "",
      registration_url: event.registration_url || "",
      featured_image: event.featured_image || "",
      status: event.status || "published",
      promoted: !!event.promoted,
    });
  }, [open, event]);

  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const handleSave = async () => {
    if (!form.title.trim() || !form.start_time) {
      toast.error("Title and start time are required");
      return;
    }
    setSaving(true);
    try {
      const program = form.program.trim();
      const data = {
        title: form.title.trim(),
        description: form.description.trim(),
        program: program || undefined,
        program_slug: program ? programSlug(program) : undefined,
        event_type: form.event_type,
        category: form.category,
        start_time: toIso(form.start_time),
        end_time: toIso(form.end_time),
        location: form.location.trim() || undefined,
        // Stored only when it is a link that can't carry script (http(s) or a path).
        virtual_link: safeUrl(form.virtual_link) || undefined,
        registration_url: safeUrl(form.registration_url) || undefined,
        featured_image: form.featured_image.trim() || undefined,
      };
      if (canManageStatus) data.status = form.status;
      if (canPromote) data.promoted = form.promoted;

      await base44.entities.Event.update(event.id, data);
      toast.success("Event updated");
      onSaved?.();
      onOpenChange(false);
    } catch (err) {
      toast.error(err.message || "Could not save the event");
    } finally {
      setSaving(false);
    }
  };

  if (!form) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-white text-black border-black/10">
        <DialogHeader>
          <DialogTitle>Edit Event</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          <div>
            <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Event Title *</Label>
            <Input value={form.title} onChange={(e) => set("title", e.target.value)} className="mt-1 bg-white text-black" />
          </div>

          <div>
            <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={4}
              className="mt-1 block h-32 max-h-48 w-full resize-y overflow-y-auto bg-white text-black"
            />
          </div>

          <ProgramSelect value={form.program} onChange={(v) => set("program", v)} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Format</Label>
              <Select value={form.event_type} onValueChange={(v) => set("event_type", v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="virtual">Virtual</SelectItem>
                  <SelectItem value="in_person">In-Person</SelectItem>
                  <SelectItem value="hybrid">Hybrid</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Category</Label>
              <Select value={form.category} onValueChange={(v) => set("category", v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="networking">Networking</SelectItem>
                  <SelectItem value="training">Training</SelectItem>
                  <SelectItem value="fundraiser">Fundraiser</SelectItem>
                  <SelectItem value="rally">Rally</SelectItem>
                  <SelectItem value="panel">Panel</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Start Time *</Label>
              <Input type="datetime-local" value={form.start_time} onChange={(e) => set("start_time", e.target.value)} className="mt-1 bg-white text-black" />
            </div>
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">End Time</Label>
              <Input type="datetime-local" value={form.end_time} onChange={(e) => set("end_time", e.target.value)} className="mt-1 bg-white text-black" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Location</Label>
              <Input value={form.location} onChange={(e) => set("location", e.target.value)} placeholder="123 Main St, City, State" className="mt-1 bg-white text-black" />
            </div>
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Virtual Link</Label>
              <Input value={form.virtual_link} onChange={(e) => set("virtual_link", e.target.value)} placeholder="https://zoom.us/..." className="mt-1 bg-white text-black" />
            </div>
          </div>

          <div>
            <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Registration URL</Label>
            <Input value={form.registration_url} onChange={(e) => set("registration_url", e.target.value)} placeholder="https://..." className="mt-1 bg-white text-black" />
          </div>

          <ImageUploadField
            label="Featured Image"
            value={form.featured_image}
            onChange={(url) => set("featured_image", url)}
            previewClassName="w-full h-40 object-cover"
            emptyClassName="w-full h-40"
            tips={<ShareImageTips variant="cover" />}
            helper="Upload from your device, drag an image in, or paste it. You can also paste an image URL below."
          />
          <Input
            value={form.featured_image}
            onChange={(e) => set("featured_image", e.target.value)}
            placeholder="or paste an image URL (https://...)"
            className="text-xs bg-white text-black"
          />

          {canManageStatus && (
            <div>
              <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Status</Label>
              <Select value={form.status} onValueChange={(v) => set("status", v)}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}

          {canPromote && (
            <label className="flex items-center gap-3 p-4 border border-black/10 rounded-xl bg-[#12ccf7]/5 cursor-pointer">
              <input type="checkbox" checked={form.promoted} onChange={(e) => set("promoted", e.target.checked)} className="w-4 h-4 accent-[#12ccf7]" />
              <div>
                <span className="text-sm font-semibold">Promote this event</span>
                <p className="text-xs text-black/50">Featured events appear in the Promoted Events rail on the Events page.</p>
              </div>
            </label>
          )}

          <div className="flex items-center gap-2 pt-2">
            <Button onClick={handleSave} disabled={saving} className="bg-black text-white hover:bg-black/80 rounded-full">
              <Save className="w-4 h-4 mr-1" /> {saving ? "Saving…" : "Save Changes"}
            </Button>
            <Button variant="outline" className="rounded-full bg-white text-black border-black/20 hover:bg-black/5 hover:text-black" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}