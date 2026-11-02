import React, { useState } from "react";
import { Link } from "react-router-dom";
import { PARTNER_LOGOS } from "@/components/talent/PostElectionProgramHeader";

// Registration happens on this site, so a visitor clicking through never leaves
// the microsite. After verifying, they come back to this experience.
const REGISTER_PATH = "/talent-in-transition/register?returnTo=/talent-in-transition";

// Floating registration card for the 2026 Post-Election Training Series.
// Shown across the Talent in Transition experience (which is also what
// campaignprofessionals.org serves) and dismissible for the visit.
export default function RegistrationPopup() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <aside
      className="tt-regpop"
      aria-label="Register for the Post-Election Training Series"
    >
      <button
        type="button"
        className="tt-regpop-close"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss registration notice"
      >
        ✕
      </button>
      <img
        className="tt-regpop-logos"
        src={PARTNER_LOGOS}
        alt="DNC, Arena, and GAIN Power"
      />
      <div className="tt-regpop-inner">
        <div className="tt-regpop-title">Post-Election Training Series</div>
        <div className="tt-regpop-date">
          First training starts on
          <strong>Tuesday, 11.10.26</strong>
        </div>
        <Link className="tt-regpop-cta" to={REGISTER_PATH}>
          <span className="tt-regpop-cta-label">Register here</span>
          <span className="tt-regpop-cta-url">Create your free account</span>
        </Link>
      </div>
    </aside>
  );
}