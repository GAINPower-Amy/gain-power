import React, { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";

// Cloudflare Turnstile human check. Renders nothing (and never blocks the form)
// unless verification is fully configured on the server.
export default function TurnstileWidget({ onToken, onEnabled }) {
  const ref = useRef(null);
  const [siteKey, setSiteKey] = useState("");

  useEffect(() => {
    let cancelled = false;
    base44.functions.invoke("getTurnstileConfig", {})
      .then((res) => {
        if (cancelled) return;
        if (res?.data?.enabled && res.data.site_key) {
          setSiteKey(res.data.site_key);
          onEnabled?.(true);
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!siteKey) return undefined;
    let widgetId = null;
    const render = () => {
      if (!ref.current || !window.turnstile || widgetId !== null) return;
      widgetId = window.turnstile.render(ref.current, {
        sitekey: siteKey,
        callback: (t) => onToken?.(t),
        "expired-callback": () => onToken?.(""),
        "error-callback": () => onToken?.(""),
      });
    };
    if (window.turnstile) {
      render();
    } else {
      let script = document.getElementById("cf-turnstile-script");
      if (!script) {
        script = document.createElement("script");
        script.id = "cf-turnstile-script";
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener("load", render);
    }
    return () => {
      if (widgetId !== null && window.turnstile) {
        try { window.turnstile.remove(widgetId); } catch (_) { /* ignore */ }
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteKey]);

  if (!siteKey) return null;
  return <div ref={ref} className="flex justify-center my-2" />;
}
