import React from "react";
import { PARTNER_LOGOS } from "@/components/talent/PostElectionProgramHeader";

// The fundraising pages put the giving form front and center: a blue field with the
// series lockup above one card that splits into the case for giving on the left and
// the ActBlue form on the right.
export default function SeriesFundraisingPanel({
  title,
  paragraphs = [],
  linkLabel,
  linkHref,
  children,
}) {
  return (
    <section className="tt-fund">
      <div className="tt-fund-inner">
        <div className="tt-fund-card">
          <div className="tt-fund-copy">
            <div className="tt-fund-head">
              <img
                className="tt-fund-lockup"
                src={PARTNER_LOGOS}
                alt="Arena, GAIN Power, and the DNC"
              />
              <p className="tt-fund-series">2026 Post-Election Series</p>
            </div>
            <h1>{title}</h1>
            {paragraphs.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
            {linkHref && (
              <a
                className="tt-fund-link"
                href={linkHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                {linkLabel}
              </a>
            )}
          </div>
          <div className="tt-fund-form">{children}</div>
        </div>
      </div>
    </section>
  );
}