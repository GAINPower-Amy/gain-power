import React from "react";
import TalentTransitionShell from "@/components/talent/TalentTransitionShell";
import PastedEmbed from "@/components/talent/PastedEmbed";
import { DONATE_EMBED_HTML, DONATE_FALLBACK_URL } from "@/data/programFundraising";

export default function DonateToTheSeries() {
  return (
    <TalentTransitionShell activeSection="donate" footerTitle="Support the 2026 Post-Election Series">
      <div className="tt-intro" style={{ paddingTop: 40 }}>
        <p className="tt-eyebrow">2026 Post-Election Training Series</p>
        <h1>Donate to the series</h1>
        <p className="tt-lead">
          Every gift keeps the training free for the staffers who ran 2026 and are
          deciding whether they can afford to stay in this work.
        </p>
      </div>

      <section className="tt-section">
        {DONATE_EMBED_HTML ? (
          <PastedEmbed html={DONATE_EMBED_HTML} />
        ) : (
          <div className="tt-notice">
            <div>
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
            </div>
          </div>
        )}
      </section>
    </TalentTransitionShell>
  );
}