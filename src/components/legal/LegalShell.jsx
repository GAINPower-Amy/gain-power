import React from "react";
import { Link } from "react-router-dom";

// A deliberately plain shell for policy documents: no marketing navigation, ads,
// chat widget, or promo banners. Reviewers and crawlers must be able to read the
// document as a document.
const LEGAL_LINKS = [
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms and Conditions" },
  { to: "/cookie-policy", label: "Cookie Policy" },
  { to: "/code-of-conduct", label: "Code of Conduct" },
  { to: "/nda", label: "Non-Disclosure Agreement" },
  { to: "/recommendation-guidelines", label: "Recommendation Guidelines" },
];

export default function LegalShell({ children }) {
  return (
    <div className="bg-white text-black min-h-screen">
      <header className="border-b border-black/10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2">
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/71164d9b0_BlackSquarebackgroundFisticonforbase55.png"
              alt="GAIN Power icon"
              className="w-8 h-8 rounded-md object-cover"
            />
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/9e6021ce4_BlackOfficial2023GAINPowerLogowide2500x500px.png"
              alt="GAIN Power"
              className="h-6 w-auto"
            />
          </Link>
          <Link to="/" className="text-xs font-semibold uppercase tracking-wide text-black/50 hover:text-black">
            gainpower.org
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 md:py-16">{children}</main>

      <footer className="border-t border-black/10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
          <nav className="flex flex-wrap gap-x-5 gap-y-2 mb-4">
            {LEGAL_LINKS.map((l) => (
              <Link key={l.to} to={l.to} className="text-xs text-black/60 hover:text-black underline">
                {l.label}
              </Link>
            ))}
          </nav>
          <p className="text-xs text-black/40 leading-relaxed">
            GAIN Power, LLC · Privacy and legal questions: amy@gainpower.org · © {new Date().getFullYear()} GAIN Power, LLC.
          </p>
        </div>
      </footer>
    </div>
  );
}