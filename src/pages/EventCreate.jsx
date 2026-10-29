import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, CalendarPlus } from "lucide-react";
import PageMeta from "@/components/shared/PageMeta";
import ShareImageTips from "@/components/shared/ShareImageTips";
import ImageUploadField from "@/components/shared/ImageUploadField";
import { programSlug } from "@/lib/program";

export default function EventCreate() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    event_type: "virtual",
    category: "networking",
    start_time: "",
    end_time: "",
    location: "",
    virtual_link: "",
    registration_url: "",
    featured_image: "",
    program: "",
    promoted: false,
  });

  const handleChange = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const generateSlug = (title) =>
    title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") + "-" + Date.now().toString(36).slice(-5);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.start_time) {
      toast({ title: "Please provide a title and start time.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const isAdmin = user?.role === "admin";
      const eventData = {
        title: form.title.trim(),
        description: form.description.trim(),
        event_type: form.event_type,
        category: form.category,
        start_time: new Date(form.start_time).toISOString(),
        end_time: form.end_time ? new Date(form.end_time).toISOString() : undefined,
        location: form.location.trim() || undefined,
        virtual_link: form.virtual_link.trim() || undefined,
        registration_url: form.registration_url.trim() || undefined,
        featured_image: form.featured_image.trim() || undefined,
        program: form.program.trim() || undefined,
        program_slug: form.program.trim() ? programSlug(form.program) : undefined,
        slug: generateSlug(form.title),
        timezone: "America/New_York",
        status: isAdmin ? "published" : "pending_approval",
        promoted: isAdmin && form.promoted ? true : false,
      };
      await base44.entities.Event.create(eventData);
      toast({
        title: isAdmin ? "Event published!" : "Event submitted for approval!",
        description: isAdmin ? "Your event is now live." : "An admin will review your event before it goes live.",
      });
      navigate("/Events");
    } catch (err) {
      toast({ title: "Failed to create event", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <PageMeta title="Create Event" />
      <Link to="/Events" className="inline-flex items-center gap-1 text-sm text-black/50 hover:text-black mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Events
      </Link>

      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-[#12ccf7] border-2 border-black flex items-center justify-center">
          <CalendarPlus className="w-5 h-5 text-black" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create an Event</h1>
          <p className="text-black/50 text-sm mt-1">
            {user?.role === "admin"
              ? "Publish a new event to the community."
              : "Submit your event for admin approval before it goes live."}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white border border-black/10 rounded-2xl p-6 sm:p-8">
        <div>
          <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Event Title *</Label>
          <Input value={form.title} onChange={(e) => handleChange("title", e.target.value)} placeholder="e.g. RootsCamp 2026 Kickoff" className="mt-2" required />
        </div>

        <div>
          <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Description</Label>
          <Textarea value={form.description} onChange={(e) => handleChange("description", e.target.value)} placeholder="Tell people what this event is about..." rows={4} className="mt-2" />
        </div>

        <div>
          <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Program / Series</Label>
          <Input value={form.program} onChange={(e) => handleChange("program", e.target.value)} placeholder="e.g. RootsCamp" className="mt-2" />
          <p className="text-xs text-black/50 mt-1">Optional. Events given the same program name are collected on one page.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Event Type</Label>
            <Select value={form.event_type} onValueChange={(v) => handleChange("event_type", v)}>
              <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="virtual">Virtual</SelectItem>
                <SelectItem value="in_person">In-Person</SelectItem>
                <SelectItem value="hybrid">Hybrid</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Category</Label>
            <Select value={form.category} onValueChange={(v) => handleChange("category", v)}>
              <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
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
            <Input type="datetime-local" value={form.start_time} onChange={(e) => handleChange("start_time", e.target.value)} className="mt-2" required />
          </div>
          <div>
            <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">End Time</Label>
            <Input type="datetime-local" value={form.end_time} onChange={(e) => handleChange("end_time", e.target.value)} className="mt-2" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Location (Address)</Label>
            <Input value={form.location} onChange={(e) => handleChange("location", e.target.value)} placeholder="123 Main St, City, State" className="mt-2" />
          </div>
          <div>
            <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Virtual Link</Label>
            <Input value={form.virtual_link} onChange={(e) => handleChange("virtual_link", e.target.value)} placeholder="https://zoom.us/..." className="mt-2" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Label className="text-xs font-semibold uppercase tracking-wider text-black/50">Registration URL</Label>
            <Input value={form.registration_url} onChange={(e) => handleChange("registration_url", e.target.value)} placeholder="https://..." className="mt-2" />
          </div>
          <div className="sm:col-span-2">
            <ImageUploadField
              label="Featured Image"
              value={form.featured_image}
              onChange={(url) => handleChange("featured_image", url)}
              previewClassName="w-full h-48 object-cover"
              emptyClassName="w-full h-48"
              tips={<ShareImageTips variant="cover" />}
              helper="Upload from your device, drag an image in, or paste it. You can also paste an image URL below."
            />
            <Input
              value={form.featured_image}
              onChange={(e) => handleChange("featured_image", e.target.value)}
              placeholder="or paste an image URL (https://...)"
              className="mt-2 text-xs"
            />
          </div>
        </div>

        {user?.role === "admin" && (
          <label className="flex items-center gap-3 p-4 border border-black/10 rounded-xl bg-[#12ccf7]/5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.promoted}
              onChange={(e) => handleChange("promoted", e.target.checked)}
              className="w-4 h-4 accent-[#12ccf7]"
            />
            <div>
              <span className="text-sm font-semibold">Promote this event</span>
              <p className="text-xs text-black/50">Featured events appear in the Promoted Events rail at the top of the Events page.</p>
            </div>
          </label>
        )}

        <div className="flex items-center gap-3 pt-2">
          <Button type="submit" disabled={submitting} className="bg-[#12ccf7] hover:bg-[#12ccf7]/90 text-black font-bold">
            {submitting ? "Submitting..." : user?.role === "admin" ? "Publish Event" : "Submit for Approval"}
          </Button>
          <Link to="/Events">
            <Button type="button" variant="outline">Cancel</Button>
          </Link>
        </div>
      </form>
    </div>
  );
}