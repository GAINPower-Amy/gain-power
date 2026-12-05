import React, { useState } from "react";

// Employer logo for job cards. Postings often carry no logo, and some carry a
// dead or junk image URL from the source feed: in both cases we show the
// employer's initial instead of a broken-image icon.
export default function JobLogo({ src, name, imgClassName = "", letterClassName = "" }) {
  const [failed, setFailed] = useState(false);
  const usable = typeof src === "string" && /^https?:\/\//i.test(src) && !failed;

  if (!usable) {
    return <span className={letterClassName}>{(name || "C").charAt(0).toUpperCase()}</span>;
  }

  return (
    <img
      src={src}
      alt={name ? `${name} logo` : "Employer logo"}
      className={imgClassName}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}