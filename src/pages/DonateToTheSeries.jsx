import React from "react";
import TalentTransitionShell from "@/components/talent/TalentTransitionShell";
import ActBlueEmbed from "@/components/talent/ActBlueEmbed";
import {
  DONATE_EMBED_HTML,
  DONATE_FALLBACK_URL,
  SERIES_BANNER_URL,
} from "@/data/programFundraising";

const WHERE_IT_GOES = [
  {
    title: "Advisor hours",
    body: "One-on-one sessions with people who have hired and managed campaign staff for twenty years.",
  },
  {
    title: "Outreach to laid-off staffers",
    body: "Getting the invitation in front of the people who were on payroll in October and are job hunting in November.",
  },
  {
    title: "Sessions that stay free",
    body: "Workshops, recordings, and accessibility so nobody is priced out of their own career.",
  },
];

export default function DonateToTheSeries() {
  return (
    <TalentTransitionShell activeSection="donate" footerTitle="Support the 2026 Post-Election Series">
      <div className="tt-intro" style={{ paddingTop: 32 }}>
        <img
          src={SERIES_BANNER_URL}
          alt="2026 Post-Election Series — the DNC, Arena, and GAIN Power"
          style={{ width: "100%", height: "auto", display: "block", marginBottom: 32 }}
        />
        <p className="tt-eyebrow">2026 Post-Election Training Series</p>
        <h1>Donate to the series</h1>
        <p className="tt-lead">
          When a campaign ends, the staff get laid off in a week. The people who know
          how to win elections scatter, and most of them can't afford to wait for the
          next cycle. GAIN Power, Arena, and the DNC are running a free 14-part series
          to catch them: skill-building workshops, résumé and interview support,
          advisors, and a network that leads to real jobs.
        </p>
        <p className="tt-lead">
          It's free because we want the person who just knocked doors for two years to
          be able to say yes. That only works if people like you fund it.
        </p>
      </div>

      <section className="tt-section">
        <div className="tt-notice">
          <div>
            <p>
              <strong>Give what you can.</strong> $25, $50, $100, $250, $500 — every
              dollar keeps a staffer in a session, in front of an advisor, and in front
              of an employer.
            </p>
          </div>
        </div>

        {DONATE_EMBED_HTML ? (
          <ActBlueEmbed
            html={DONATE_EMBED_HTML}
            fallbackUrl={DONATE_FALLBACK_URL}
            fallbackLabel="Give now"
            fallbackNote="The secure ActBlue form loads on gainpower.org and campaignprofessionals.org."
          />
        ) : (
          <p>
            <a
              className="tt-button"
              href={DONATE_FALLBACK_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Give now
            </a>
          </p>
        )}

        <p className="tt-small" style={{ marginTop: 24 }}>
          GAIN Power is a project of GAIN Power, LLC, and is not a 501(c)(3).
          Contributions are not tax-deductible and charitable expenses, but may
          be treated as business expenses. Please check with your accountant.
        </p>
      </section>

      <section className="tt-section">
        <div className="tt-section-heading">
          <h2>Where your gift goes</h2>
        </div>
        <div className="tt-grid tt-grid-three">
          {WHERE_IT_GOES.map((item) => (
            <article className="tt-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>
    </TalentTransitionShell>
  );
}