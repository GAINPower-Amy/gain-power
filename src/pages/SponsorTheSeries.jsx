import React from "react";
import TalentTransitionShell from "@/components/talent/TalentTransitionShell";
import PastedEmbed from "@/components/talent/PastedEmbed";
import { SPONSOR_EMBED_HTML, SPONSOR_EMAIL } from "@/data/programFundraising";

export default function SponsorTheSeries() {
  return (
    <TalentTransitionShell activeSection="sponsor" footerTitle="Sponsor the 2026 Post-Election Series">
      <div className="tt-intro" style={{ paddingTop: 40 }}>
        <p className="tt-eyebrow">2026 Post-Election Training Series</p>
        <h1>Sponsor the series</h1>
        <p className="tt-lead">
          Put your organization behind the free training, job search support, and
          network that keeps 2026 campaign professionals in the movement.
        </p>
      </div>

      <section className="tt-section">
        {SPONSOR_EMBED_HTML ? (
          <PastedEmbed html={SPONSOR_EMBED_HTML} />
        ) : (
          <div className="tt-notice">
            <div>
              <p>
                <strong>Sponsorship inquiries:</strong>{" "}
                <a href={`mailto:${SPONSOR_EMAIL}?subject=Sponsoring%20the%202026%20Post-Election%20Series`}>
                  {SPONSOR_EMAIL}
                </a>
              </p>
            </div>
          </div>
        )}
      </section>
    </TalentTransitionShell>
  );
}