import React, { useState } from "react";
import { Mail, MapPin, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { useAuthAction } from "@/hooks/useAuthAction";
import QuickAccessBar from "@/components/shared/QuickAccessBar";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);
  const requireAuth = useAuthAction();

  const handleSubmit = async (e) => {
    e.preventDefault();
    requireAuth(async () => {
      setSending(true);
      await base44.integrations.Core.SendEmail({
        to: "info@gainpower.org",
        subject: `Contact Form: ${form.name}`,
        body: `From: ${form.name} (${form.email})\n\n${form.message}`,
      });
      toast.success("Message sent! We'll get back to you soon.");
      setForm({ name: "", email: "", message: "" });
      setSending(false);
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Contact Us</h1>
      <p className="text-black/50 mt-3">We'd love to hear from you. Send us a message and we'll get back to you.</p>

      <div className="grid md:grid-cols-2 gap-10 mt-10">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="rounded-xl" />
          <Input type="email" placeholder="Your email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="rounded-xl" />
          <Textarea placeholder="Your message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required rows={5} className="rounded-xl" />
          <Button type="submit" disabled={sending} className="bg-black text-white hover:bg-black/80 rounded-full px-6">
            <Send className="w-4 h-4 mr-2" /> {sending ? "Sending..." : "Send Message"}
          </Button>
        </form>
        <div className="space-y-6">
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-[#12ccf7] mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Email</p>
              <p className="text-sm text-black/50">info@gainpower.org</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#12ccf7] mt-0.5" />
            <div>
              <p className="font-semibold text-sm">Location</p>
              <p className="text-sm text-black/50">Washington, DC</p>
            </div>
          </div>
        </div>
      </div>
      <QuickAccessBar />
    </div>
  );
}