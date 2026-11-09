import React, { useEffect, useState } from "react";
import PastedEmbed from "@/components/talent/PastedEmbed";

// ActBlue only renders an embedded form on the domains registered with that form
// (gainpower.org and campaignprofessionals.org). Anywhere else — the editor preview
// or a base44.app address — it answers with an error page, so the frame would sit
// blank. ActBlue posts that error to the parent page, so when it arrives we show the
// plain donation link instead of an empty box.
const ALLOWED_ORIGIN = "https://secure.actblue.com";

export default function ActBlueEmbed({ html, fallbackUrl, fallbackLabel, fallbackNote }) {
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const onMessage = (event) => {
      if (event.origin !== ALLOWED_ORIGIN) return;
      let data = event.data;
      if (typeof data === "string") {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }
      if (data && data.action === "error" && data.allowOrigin) setBlocked(true);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  if (blocked) {
    return (
      <div>
        <p>
          <a
            className="tt-button"
            href={fallbackUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {fallbackLabel}
          </a>
        </p>
        <p className="tt-small">
          {fallbackNote} This page's address is{" "}
          <code>{window.location.origin}</code> — add it to the form's allowed
          domains in ActBlue to show the form here.
        </p>
      </div>
    );
  }

  return <PastedEmbed html={html} />;
}