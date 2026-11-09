import React, { useEffect, useRef } from "react";

// Renders a pasted third-party embed (iframe, form, or script markup).
// Scripts inside pasted markup do not run when injected as HTML, so each one is
// recreated as a fresh script element after injection.
export default function PastedEmbed({ html, className = "" }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !html) return;
    host.innerHTML = html;
    host.querySelectorAll("script").forEach((old) => {
      const fresh = document.createElement("script");
      Array.from(old.attributes).forEach((attr) =>
        fresh.setAttribute(attr.name, attr.value)
      );
      fresh.text = old.textContent || "";
      old.replaceWith(fresh);
    });
  }, [html]);

  if (!html) return null;
  return <div ref={hostRef} className={className} />;
}