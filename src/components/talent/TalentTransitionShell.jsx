import React from "react";
import { Link, NavLink } from "react-router-dom";
import "@/pages/TalentTransition.css";

export const TT_ROOT = "/talent-in-transition";
export const PROGRAM_URL =
  "/program/2026-post-election-training-series-in-partnership-with-dnc-arena";

// The Careers tab now opens the GAIN Power Career Center. The in-site careers
// page is kept (still reachable at /talent-in-transition/careers) for cleanup later.
export const CAREER_CENTER_URL = "https://careercenter.gainpower.org/";

export const ROOTSCAMP_URL = "https://rootscamp.app/";

// The same ActBlue page the main GAIN Power header's Donate button uses.
export const DONATE_URL = "https://secure.actblue.com/donate/politicalpower";

// A third entry marks a link that leaves the site.
const NAV = [
  ["", "Start here"],
  ["essentials", "Practical help"],
  ["states", "State resources"],
  ["careers", "Careers", CAREER_CENTER_URL],
  ["rootscamp", "RootsCamp", ROOTSCAMP_URL],
  ["events", "Events"],
  ["partners", "Partner programs"],
];

const join = (section = "") => TT_ROOT + (section ? "/" + section : "");

// Shared chrome (header, section nav, footer) for Talent in Transition and the
// pages that live inside that experience. The header is a single slim bar so the
// section nav and the page content carry the page.
export default function TalentTransitionShell({
  children,
  activeSection,
  footerTitle = "Talent in Transition",
}) {
  return (
    <div className="tt-site">
      <a className="tt-skip" href="#tt-main">
        Skip to content
      </a>
      <header className="tt-header">
        <div className="tt-brandbar">
          <Link to={join("")} className="tt-brandbar-link">
            <strong className="tt-brandbar-title">Talent in Transition</strong>
            <span className="tt-brandbar-tagline">
              Supporting the campaign professionals who power democracy.
            </span>
          </Link>
          <div className="tt-brandbar-end">
            <span className="tt-brandbar-program">A program of GAIN Power</span>
            <div className="tt-brandbar-ctas">
              <a
                className="tt-cta tt-cta--sponsor"
                href="mailto:amy@gainpower.org?subject=Sponsoring%20the%202026%20Post-Election%20Series"
              >
                Sponsor
              </a>
              <a
                className="tt-cta tt-cta--donate"
                href={DONATE_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Donate
              </a>
            </div>
          </div>
        </div>
        <nav aria-label="Talent in Transition" className="tt-nav">
          {NAV.map(([slug, label, externalUrl]) =>
            externalUrl ? (
              <a
                key={slug}
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {label}
              </a>
            ) : (
              <NavLink
                key={slug}
                to={join(slug)}
                end={slug === ""}
                className={({ isActive }) =>
                  isActive || (activeSection && activeSection === slug)
                    ? "tt-nav-active"
                    : ""
                }
              >
                {label}
              </NavLink>
            )
          )}
        </nav>
      </header>
      <main id="tt-main" className="tt-main">
        {children}
      </main>
      <footer className="tt-footer">
        <div className="tt-footer-inner">
          <div>
            <strong>{footerTitle}</strong>
            <p>
              Supporting the campaign professionals who power democracy.
              <br />
              A program of GAIN Power.
            </p>
          </div>
          <div className="tt-footer-links">
            <Link to={join("resources")}>Resource library</Link>
            <Link to={join("plan")}>Support plan</Link>
            <Link to="/contact">Contact GAIN Power</Link>
            <Link to="/privacy">Privacy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}