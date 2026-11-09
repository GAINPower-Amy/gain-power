import React, { useEffect, useState } from "react";

// ActBlue's embedded form only renders for host addresses the form has approved, and it
// reads that address from its host_origin parameter (ActBlue's own script passes it too).
// A bare embed URL without it returns 404, so the frame always sends the page's origin.
export default function ActBlueFormFrame({ token, title, fallbackUrl }) {
  const [src, setSrc] = useState("");

  useEffect(() => {
    if (!token) return;
    const params = new URLSearchParams({
      host_origin: window.location.origin,
      embed_id: token,
    });
    setSrc(`https://secure.actblue.com/cf/embed/form/${token}?${params}`);
  }, [token]);

  if (!src) return null;

  return (
    <div className="tt-ab">
      <iframe
        src={src}
        title={title}
        className="tt-ab-frame"
        sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-forms allow-popups"
        frameBorder="0"
        allow="payment"
      />
      {fallbackUrl && (
        <p className="tt-small tt-ab-fallback">
          Form not loading?{" "}
          <a href={fallbackUrl} target="_blank" rel="noopener noreferrer">
            Open it in a new tab
          </a>
        </p>
      )}
    </div>
  );
}