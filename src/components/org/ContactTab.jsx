import React, { useState } from "react";
import { Mail, Globe, Linkedin, Twitter, Instagram, Youtube, Link2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";

export default function ContactTab({ org, user }) {
  const [form, setForm] = useState({ name: user?.full_name || "", email: user?.email || "", message: "" });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const socials = [
    { url: org.social_linkedin, icon: Linkedin, label: "LinkedIn" },
    { url: org.social_twitter, icon: Twitter, label: "X / Twitter" },
    { url: org.social_instagram, icon: Instagram, label: "Instagram" },
    { url: org.social_youtube, icon: Youtube, label: "YouTube" },
    { url: org.social_other, icon: Link2, label: "Other" },
  ].filter((s) => s.url);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!org.contact_email) return;
    setSending(true);
    await base44.integrations.Core.SendEmail({
      to: org.contact_email,
      subject: `New inquiry from ${form.name} via GAINPower`,
      body: `Name: ${form.name}\nEmail: ${form.email}\n\nMessage:\n${form.message}`,
    });
    setSent(true);
    setSending(false);
  };

  return (
    <div className="grid md:grid-cols-2 gap-10">
      {/* Contact form */}
      <div>
        <h3 className="font-bold text-base mb-4">Send a Message</h3>
        {sent ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
            <p className="font-bold text-green-700">Message sent!</p>
            <p className="text-sm text-green-600 mt-1">We've forwarded your inquiry to {org.org_name}.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
              className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30"
            />
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Your email"
              className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30"
            />
            <textarea
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="How can they help you? Tell them about your campaign or project..."
              rows={5}
              className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30 resize-none"
            />
            <Button
              type="submit"
              disabled={sending}
              className="w-full bg-black text-white hover:bg-black/80 rounded-full font-bold text-xs uppercase tracking-wider gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              {sending ? "Sending..." : "Send Inquiry"}
            </Button>
            {!user && (
              <p className="text-xs text-black/40 text-center">
                <button type="button" onClick={() => base44.auth.redirectToLogin()} className="underline">Sign in</button> for faster contact
              </p>
            )}
          </form>
        )}
      </div>

      {/* Links & social */}
      <div className="space-y-6">
        {org.website && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-black/30 mb-2">Website</p>
            <a href={org.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-[#144fd9] hover:underline">
              <Globe className="w-4 h-4" /> {org.website}
            </a>
          </div>
        )}
        {org.contact_email && org.show_contact_email && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-black/30 mb-2">Email</p>
            <a href={`mailto:${org.contact_email}`} className="flex items-center gap-2 text-sm hover:text-[#144fd9]">
              <Mail className="w-4 h-4" /> {org.contact_email}
            </a>
          </div>
        )}
        {socials.length > 0 && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-black/30 mb-2">Follow</p>
            <div className="space-y-2">
              {socials.map((s) => (
                <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-black/60 hover:text-black">
                  <s.icon className="w-4 h-4" /> {s.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}