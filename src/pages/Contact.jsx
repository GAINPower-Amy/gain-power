import React, { useState } from "react";
import { Mail, MapPin, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { useAuthAction } from "@/hooks/useAuthAction";
import QuickAccessBar from "@/components/shared/QuickAccessBar";
import TurnstileWidget from "@/components/shared/TurnstileWidget";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [tsToken, setTsToken] = useState("");
  const [tsEnabled, setTsEnabled] = useState(false);
  const [startedAt] = useState(() => Date.now());
  const requireAuth = useAuthAction();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (tsEnabled && !tsToken) {
      toast.error("Please complete the human check first.");
      return;
    }
    requireAuth(async () => {
      setSending(true);
      try {
        await base44.functions.invoke("submitContactForm", {
          name: form.name, email: form.email, message: form.message,
          honeypot, started_at: startedAt, turnstile_token: tsToken,
        });
        toast.success("Message sent! We'll get back to you soon.");
        setForm({ name: "", email: "", message: "" });
      } catch (err) {
        toast.error(err?.response?.data?.error || "Message could not be sent. Please try again.");
      } finally {
        setSending(false);
      }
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
          <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
            <label>Leave this field empty<input type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} /></label>
          </div>
          <TurnstileWidget onToken={setTsToken} onEnabled={setTsEnabled} />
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