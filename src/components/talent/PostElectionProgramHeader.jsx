import React from "react";

const PARTNER_LOGOS = "https://media.base44.com/images/public/698df6f8e4033c78a98bc691/44c50ef06_image.png";

export default function PostElectionProgramHeader({ photo }) {
  return (
    <section className="tt-series-hero" aria-labelledby="post-election-title">
      <span
        className="tt-series-hero-bg"
        style={{ backgroundImage: `url(${photo})` }}
        aria-hidden="true"
      />
      <div className="tt-series-hero-inner">
        <img
          src={PARTNER_LOGOS}
          alt="DNC, Arena, and GAIN Power logos"
          className="tt-series-logos"
        />
        <div className="tt-series-hero-copy">
          <h1 id="post-election-title">
            2026 Post-Election Programs <span>for Campaign Professionals</span>
          </h1>
          <p className="tt-series-partnership">In partnership with the DNC &amp; Arena</p>
        </div>
      </div>
    </section>
  );
}