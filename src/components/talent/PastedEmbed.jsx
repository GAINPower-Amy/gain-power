import React, { useEffect, useRef } from "react";

// Scripts pasted inside embed markup do not run when injected as HTML, so each one
// is recreated as a fresh element. A third-party SDK must only be included once per
// page load: ActBlue's script throws if its tag appears a second time, and it watches
// the page so a form mounted later is still wired up. So an external script is added
// to the page's head once and kept there, and an inline script runs once.
const executed = new Set();

const hasExternalScript = (src) =>
  Array.from(document.querySelectorAll("script[src]")).some(
    (el) => el.getAttribute("src") === src
  );

export default function PastedEmbed({ html, className = "" }) {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !html) return;
    host.innerHTML = html;
    host.querySelectorAll("script").forEach((old) => {
      const src = old.getAttribute("src");
      const code = old.textContent || "";

      if (src) {
        old.remove();
        if (executed.has(src) || hasExternalScript(src)) return;
        executed.add(src);
        const fresh = document.createElement("script");
        Array.from(old.attributes).forEach((attr) =>
          fresh.setAttribute(attr.name, attr.value)
        );
        document.head.appendChild(fresh);
        return;
      }

      if (executed.has(code)) {
        old.remove();
        return;
      }
      executed.add(code);
      const fresh = document.createElement("script");
      Array.from(old.attributes).forEach((attr) =>
        fresh.setAttribute(attr.name, attr.value)
      );
      fresh.text = code;
      old.replaceWith(fresh);
    });
  }, [html]);

  if (!html) return null;
  return <div ref={hostRef} className={className} />;
}