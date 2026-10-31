import React from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import "@/pages/TalentTransition.css";

const GAIN_LOGO =
  "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/c0540f4fb_WhiteOfficial2023GAINPowerLogowide2500x500px.png";

export const TT_ROOT = "/talent-in-transition";
export const PROGRAM_URL =
  "/program/2026-post-election-training-series-in-partnership-with-dnc-arena";

const NAV = [
  ["", "Start here"],
  ["essentials", "Practical help"],
  ["states", "State resources"],
  ["careers", "Careers"],
  ["events", "Events"],
  ["partners", "Partner programs"],
  ["community", "Community"],
  ["task-force", "Help others"],
];

const join = (section = "") => TT_ROOT + (section ? "/" + section : "");

// Shared chrome (header, section nav, progress bar, footer) for Talent in Transition
// and the pages that live inside that experience. The branding props let a page in
// this set present under its own name (e.g. Post-Election Programs) without
// duplicating the chrome.
export default function TalentTransitionShell({
  children,
  activeSection,
  title = "A GAIN Power Resource Center",
  tagline = "for Talent in Transition",
  homeTo = TT_ROOT,
  footerTitle = "Talent in Transition",
  showPartnerStrip = true,
  partnerLogos,
  partnerLogosAlt = "Program partner logos",
}) {
  return (
    <div className="tt-site">
      <a className="tt-skip" href="#tt-main">
        Skip to content
      </a>
      <header className="tt-header">
        <div className="tt-header-inner">
          <Link to={homeTo} className="tt-brand">
            {partnerLogos ? (
              <img
                src={partnerLogos}
                alt={partnerLogosAlt}
                className="tt-brand-lockup"
              />
            ) : (
              <img src={GAIN_LOGO} alt="GAIN Power" className="tt-brand-logo" />
            )}
            <span>
              <strong>{title}</strong>
              <small>{tagline}</small>
            </span>
          </Link>
          <div className="tt-header-actions">
            <Link to="/events" className="tt-back">
              Events <CalendarDays size={15} />
            </Link>
            <Link to="/" className="tt-back tt-back-secondary">
              GAIN Power home <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        {showPartnerStrip && (
          <div className="tt-partner">
            <span className="tt-partner-label">Now running</span>
            <p>
              Our <Link to={PROGRAM_URL}>Post-Election Training Series</Link> in
              partnership with the{" "}
              <a href="https://democrats.org" target="_blank" rel="noopener noreferrer">
                DNC
              </a>{" "}
              (democrats.org) and{" "}
              <a href="https://arena.run" target="_blank" rel="noopener noreferrer">
                Arena
              </a>{" "}
              (arena.run)
            </p>
          </div>
        )}
        <nav aria-label="Talent in Transition" className="tt-nav">
          {NAV.map(([slug, label]) => (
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
          ))}
        </nav>
      </header>
      <div className="tt-progress" aria-hidden="true">
        <span />
      </div>
      <main id="tt-main" className="tt-main">
        {children}
      </main>
      <footer className="tt-footer">
        <div className="tt-footer-inner">
          <div>
            <strong>{footerTitle}</strong>
            <p>
              Supporting the people who power democracy.
              <br />
              A program of GAIN Power.
            </p>
          </div>
          <div className="tt-footer-links">
            <Link to={join("resources")}>Resource library</Link>
            <Link to={join("plan")}>Support plan</Link>
            <Link to={join("task-force")}>Talent Task Force</Link>
            <Link to="/contact">Contact GAIN Power</Link>
            <Link to="/privacy">Privacy</Link>
          </div>
        </div>
        <div className="tt-footer-note">
          Resources are for information and connection. Official agencies
          determine benefits eligibility and deadlines. ©{" "}
          {new Date().getFullYear()} GAIN Power.
        </div>
      </footer>
    </div>
  );
}