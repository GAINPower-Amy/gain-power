import React from "react";
import TalentTransitionShell from "@/components/talent/TalentTransitionShell";
import ActBlueEmbed from "@/components/talent/ActBlueEmbed";
import { SPONSOR_EMBED_HTML, SPONSOR_EMAIL } from "@/data/programFundraising";

const WHY_SPONSOR = [
  {
    title: "Reach the 2026 talent pool",
    body: "The professionals leaving campaigns right now are the people you'll hire, contract, or partner with next cycle — and they're deciding this month.",
  },
  {
    title: "Put your name on the pipeline",
    body: "Series partners are named across all 14 sessions, in the invites, and on the series page, at the moment staffers are looking for where to go next.",
  },
  {
    title: "Shape what they learn",
    body: "Sponsor a session and help set the topic — the skills your side of the movement actually needs in 2027.",
  },
];

const LEVELS = [
  {
    title: "Series partner",
    body: "Named across all 14 sessions, logo on the series page and emails, opening remarks, and first look at the talent pool.",
  },
  {
    title: "Session sponsor",
    body: "Named sponsor of one workshop, logo in that session's invite, and a short welcome to the room.",
  },
  {
    title: "Advisor sponsor",
    body: "Funds one-on-one career sessions with advisors and is recognized on the advisor page.",
  },
];

export default function SponsorTheSeries() {
  return (
    <TalentTransitionShell activeSection="sponsor" footerTitle="Sponsor the 2026 Post-Election Series">
      <div className="tt-intro" style={{ paddingTop: 40 }}>
        <p className="tt-eyebrow">2026 Post-Election Training Series</p>
        <h1>Sponsor the series</h1>
        <p className="tt-lead">
          Thousands of campaign professionals are out of work within weeks of Election
          Day. GAIN Power, Arena, and the DNC are keeping them in the movement with a
          free 14-part series of workshops, job-search support, advisors, and
          networking. Sponsorship is how it stays free.
        </p>
      </div>

      <section className="tt-section">
        {SPONSOR_EMBED_HTML ? (
          <ActBlueEmbed
            html={SPONSOR_EMBED_HTML}
            fallbackUrl={`mailto:${SPONSOR_EMAIL}?subject=Sponsoring%20the%202026%20Post-Election%20Series`}
            fallbackLabel="Start a sponsorship conversation"
            fallbackNote="The secure ActBlue form loads on gainpower.org and campaignprofessionals.org."
          />
        ) : (
          <p>
            <a
              className="tt-button"
              href={`mailto:${SPONSOR_EMAIL}?subject=Sponsoring%20the%202026%20Post-Election%20Series`}
            >
              Start a sponsorship conversation
            </a>
          </p>
        )}
      </section>

      <section className="tt-section">
        <div className="tt-section-heading">
          <h2>Why sponsor</h2>
        </div>
        <div className="tt-grid tt-grid-three">
          {WHY_SPONSOR.map((item) => (
            <article className="tt-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="tt-section">
        <div className="tt-section-heading">
          <h2>Ways to sponsor</h2>
        </div>
        <div className="tt-grid tt-grid-three">
          {LEVELS.map((item) => (
            <article className="tt-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
        <div className="tt-notice">
          <div>
            <p>
              Tell us what works for your budget and we'll build the package around
              it. <strong>Sponsorship inquiries:</strong>{" "}
              <a href={`mailto:${SPONSOR_EMAIL}?subject=Sponsoring%20the%202026%20Post-Election%20Series`}>
                {SPONSOR_EMAIL}
              </a>
            </p>
          </div>
        </div>
      </section>
    </TalentTransitionShell>
  );
}