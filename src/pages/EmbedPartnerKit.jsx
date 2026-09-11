import React, { useState } from "react";
import { Check, Copy, ExternalLink, Code2, Palette, Link2 } from "lucide-react";

const BASE_URL = "https://gain-org-link.base44.app/embed/consultants";

function buildSrc(params = {}) {
  const usp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => { if (v) usp.set(k, v); });
  const qs = usp.toString();
  return qs ? `${BASE_URL}?${qs}` : BASE_URL;
}

function buildIframe(src, height = 720) {
  return `<iframe
  src="${src}"
  style="width:100%;height:${height}px;border:0;border-radius:12px"
  loading="lazy"
  title="GAIN Power Consultant Directory"></iframe>`;
}

const PRESETS = [
  {
    name: "Default (GAIN cyan)",
    desc: "GAIN Power branding, light surface, cyan accents.",
    params: {},
    accent: "#12ccf7"
  },
  {
    name: "Dark / Hot Pink",
    desc: "Bold dark surface with magenta accents. Hides the default header subline.",
    params: { accent: "#eb00b0", bg: "#002b45", text: "#ffffff", title: "Partner Network", columns: "1" },
    accent: "#eb00b0"
  },
  {
    name: "Forest / Lime",
    desc: "Deep green surface with lime accents — pairs with climate/environmental partners.",
    params: { accent: "#bffa30", bg: "#0d2818", text: "#ffffff", title: "Vetted Consultants", columns: "2" },
    accent: "#bffa30"
  },
  {
    name: "Bare (no chrome)",
    desc: "No header, footer, or CTA — just the cards. For sites that already supply their own search/title.",
    params: { header: "hide", poweredby: "hide", cta: "hide" },
    accent: "#12ccf7"
  }
];

const PARAMS = [
  { key: "accent", desc: "Hex color for buttons, links, badges, card hover", example: "#12ccf7" },
  { key: "bg", desc: "Background color", example: "#ffffff" },
  { key: "text", desc: "Text color", example: "#000000" },
  { key: "title", desc: "Custom header title text", example: "Our Partners" },
  { key: "logo", desc: "Logo image URL, or 'none' to hide", example: "https://…/logo.png" },
  { key: "header", desc: "show | hide — hide removes logo, title, search, filters", example: "hide" },
  { key: "poweredby", desc: "show | hide — the 'Powered by GAIN Power' footer", example: "hide" },
  { key: "cta", desc: "show | hide — Join / Log in buttons", example: "hide" },
  { key: "columns", desc: "1 | 2 — single or double column layout", example: "1" },
  { key: "state", desc: "Pre-filter to a US state (e.g. 'New York')", example: "New York" },
  { key: "type", desc: "Pre-filter to an org type", example: "tech_data_vendor" },
  { key: "q", desc: "Pre-fill the search query", example: "digital" },
  { key: "limit", desc: "Max firms shown (default 50)", example: "20" }
];

function CopyBlock({ label, text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-black/40">{label}</span>
        <button onClick={copy} className="text-[11px] font-medium flex items-center gap-1 px-2 py-1 rounded-md hover:bg-black/5 text-black/60">
          {copied ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
        </button>
      </div>
      <pre className="bg-slate-900 text-slate-100 text-xs font-mono rounded-xl p-4 overflow-x-auto leading-relaxed whitespace-pre-wrap break-all">{text}</pre>
    </div>
  );
}

function PresetCard({ preset }) {
  const src = buildSrc(preset.params);
  const iframe = buildIframe(src);
  return (
    <div className="border border-black/10 rounded-2xl overflow-hidden bg-white">
      <div className="p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-3 h-3 rounded-full shrink-0" style={{ background: preset.accent }} />
          <div className="min-w-0">
            <p className="font-bold text-sm truncate">{preset.name}</p>
            <p className="text-[11px] text-black/50 leading-snug">{preset.desc}</p>
          </div>
        </div>
        <a href={src} target="_blank" rel="noopener noreferrer" className="text-[11px] font-semibold flex items-center gap-1 shrink-0 text-black/60 hover:text-black">
          Preview <ExternalLink className="w-3 h-3" />
        </a>
      </div>
      <div className="px-4 pb-4">
        <div className="rounded-xl overflow-hidden border border-black/10 bg-slate-50">
          <iframe src={src} className="w-full" style={{ height: 360, border: 0 }} loading="lazy" title={`${preset.name} preview`} />
        </div>
      </div>
      <div className="p-4 border-t border-black/10 bg-slate-50">
        <CopyBlock label="Embed snippet" text={iframe} />
      </div>
    </div>
  );
}

export default function EmbedPartnerKit() {
  const defaultSrc = buildSrc();
  const defaultIframe = buildIframe(defaultSrc);

  return (
    <div className="min-h-screen bg-slate-50 text-black">
      {/* Hero */}
      <header className="bg-black text-white">
        <div className="max-w-5xl mx-auto px-6 py-12">
          <div className="flex items-center gap-2 mb-4">
            <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/71164d9b0_BlackSquarebackgroundFisticonforbase55.png" alt="GAIN Power" className="w-8 h-8 rounded-lg" />
            <span className="font-bold tracking-tight">GAIN Power</span>
            <span className="text-white/30">/</span>
            <span className="text-white/60 text-sm">Partner Embed Kit</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            Embed the GAIN Power Consultant Directory on your site.
          </h1>
          <p className="text-white/60 mt-3 max-w-2xl leading-relaxed">
            A live, auto-updating widget of vetted pro-democracy consultants, vendors, and service providers.
            Drop one line of code on any site, restyle it to match your brand, and browsing is free —
            actions route to GAIN Power for sign-in.
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <a href={defaultSrc} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-[#12ccf7] text-black font-bold text-sm px-4 py-2.5 rounded-full hover:bg-[#12ccf7]/90">
              <ExternalLink className="w-4 h-4" /> Live preview
            </a>
            <a href="#snippet" className="inline-flex items-center gap-2 bg-white/10 text-white font-bold text-sm px-4 py-2.5 rounded-full hover:bg-white/20">
              <Code2 className="w-4 h-4" /> Get the snippet
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12 space-y-16">
        {/* Snippet */}
        <section id="snippet" className="scroll-mt-8">
          <div className="flex items-center gap-2 mb-2">
            <Code2 className="w-5 h-5 text-[#12ccf7]" />
            <h2 className="text-xl font-bold">The snippet</h2>
          </div>
          <p className="text-sm text-black/60 mb-4">Paste this into any HTML embed block (WordPress, Squarespace, Wix, Webflow, Shopify, Notion public page). That's it.</p>
          <CopyBlock label="Default embed" text={defaultIframe} />
          <div className="mt-4 flex items-center gap-2 text-xs text-black/50">
            <Link2 className="w-3.5 h-3.5" />
            Or share a direct link: <a href={defaultSrc} target="_blank" rel="noopener noreferrer" className="text-[#144fd9] font-medium hover:underline break-all">{defaultSrc}</a>
          </div>
        </section>

        {/* Presets */}
        <section>
          <div className="flex items-center gap-2 mb-2">
            <Palette className="w-5 h-5 text-[#12ccf7]" />
            <h2 className="text-xl font-bold">Theme presets</h2>
          </div>
          <p className="text-sm text-black/60 mb-6">Each preset is a live preview + a ready-to-copy snippet. Or build your own with the params below.</p>
          <div className="grid gap-6 md:grid-cols-2">
            {PRESETS.map((p) => <PresetCard key={p.name} preset={p} />)}
          </div>
        </section>

        {/* Params */}
        <section>
          <h2 className="text-xl font-bold mb-2">Customization parameters</h2>
          <p className="text-sm text-black/60 mb-4">Add any of these to the iframe <code className="bg-black/5 px-1.5 py-0.5 rounded text-xs font-mono">src</code> URL as query string params.</p>
          <div className="border border-black/10 rounded-2xl overflow-hidden bg-white">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-[11px] uppercase tracking-wider text-black/40">
                <tr>
                  <th className="px-4 py-3 font-semibold">Param</th>
                  <th className="px-4 py-3 font-semibold">What it does</th>
                  <th className="px-4 py-3 font-semibold hidden sm:table-cell">Example</th>
                </tr>
              </thead>
              <tbody>
                {PARAMS.map((p) => (
                  <tr key={p.key} className="border-t border-black/5">
                    <td className="px-4 py-3 font-mono text-[#144fd9] font-semibold whitespace-nowrap">{p.key}</td>
                    <td className="px-4 py-3 text-black/70">{p.desc}</td>
                    <td className="px-4 py-3 font-mono text-xs text-black/50 hidden sm:table-cell">{p.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FAQ */}
        <section>
          <h2 className="text-xl font-bold mb-4">Good to know</h2>
          <div className="space-y-3 text-sm text-black/70">
            <p><strong className="text-black">Auto-updating.</strong> New approved consultants appear automatically — no re-embed needed.</p>
            <p><strong className="text-black">Responsive.</strong> The widget fills its container width; set the iframe <code className="bg-black/5 px-1.5 py-0.5 rounded text-xs font-mono">height</code> to suit your layout (720px is a good default).</p>
            <p><strong className="text-black">No data passed.</strong> Browsing is read-only and public. Contact, inquiry, and application actions open GAIN Power in a new tab where sign-in is required.</p>
            <p><strong className="text-black">Custom domain.</strong> To serve from <code className="bg-black/5 px-1.5 py-0.5 rounded text-xs font-mono">directory.yourorg.org</code>, connect that domain on the GAIN Power Domains page and point the iframe <code className="bg-black/5 px-1.5 py-0.5 rounded text-xs font-mono">src</code> there.</p>
          </div>
        </section>
      </main>

      <footer className="border-t border-black/10 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-black/40">© 2026 GAIN Power. A leadership network for pro-democracy professionals.</p>
          <a href="https://gain-org-link.base44.app" target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-[#144fd9] hover:underline">gain-org-link.base44.app</a>
        </div>
      </footer>
    </div>
  );
}