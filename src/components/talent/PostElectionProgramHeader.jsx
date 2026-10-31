import React from "react";

// The DNC · Arena · GAIN Power lockup. It sits in the page header (above the
// program title and the event list), never stretched across the hero.
export const PARTNER_LOGOS =
  "https://media.base44.com/images/public/698df6f8e4033c78a98bc691/44c50ef06_image.png";

export default function PostElectionProgramHeader({ photo }) {
  return (
    <section className="tt-series-hero" aria-labelledby="post-election-title">
      <span
        className="tt-series-hero-bg"
        style={{ backgroundImage: `url(${photo})` }}
        aria-hidden="true"
      />
      <div className="tt-series-hero-inner">
        <div className="tt-series-hero-copy">
          <p className="tt-series-partners">
            In partnership with the DNC &amp; Arena
          </p>
          <h1 id="post-election-title">
            2026 Post-Election Programs <span>for Campaign Professionals</span>
          </h1>
        </div>
      </div>
    </section>
  );
}