import React from "react";
import ReactMarkdown from "react-markdown";
import { Link } from "react-router-dom";
import PageMeta from "../shared/PageMeta";

// Anchor ids used by consent snippets across the GAINiverse (e.g. /privacy#ai, /privacy#cookies).
const ANCHORS = { "AI-powered features": "ai", "Email and text messages": "sms", "Cookies and analytics": "cookies" };

const textOf = (children) =>
  React.Children.toArray(children).map((c) => (typeof c === "string" ? c : "")).join("");

const headingId = (children) => {
  const text = textOf(children);
  const bare = text.replace(/^\d+\.\s*/, "");
  if (ANCHORS[bare]) return ANCHORS[bare];
  const num = text.match(/^(\d+)\./);
  return num ? `s${num[1]}` : undefined;
};

const components = {
  h2: ({ children }) => <h2 id={headingId(children)} className="scroll-mt-24">{children}</h2>,
  a: ({ href = "", children }) =>
    href.startsWith("/") ? (
      <Link to={href} className="text-[#144fd9] underline">{children}</Link>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer" className="text-[#144fd9] underline">{children}</a>
    ),
};

export default function LegalDocument({ title, effectiveDate, markdown, related }) {
  return (
    <div className="bg-white min-h-screen">
      <PageMeta title={title} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-3">{title}</h1>
        <p className="text-black/50 font-medium mb-2">Effective date: {effectiveDate}</p>
        <p className="text-black/50 text-sm mb-10">
          Applies to all websites, apps and toolkits operated by GAIN Power, LLC and Global GAIN.
        </p>
        <div className="prose prose-slate max-w-none">
          <ReactMarkdown components={components}>{markdown}</ReactMarkdown>
        </div>
        {related && (
          <p className="mt-12 pt-6 border-t border-black/10 text-sm text-black/50">
            See also: {related.map((r, i) => (
              <React.Fragment key={r.to}>
                {i > 0 && " · "}
                <Link to={r.to} className="text-[#144fd9] underline">{r.label}</Link>
              </React.Fragment>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}
