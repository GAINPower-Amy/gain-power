import { useEffect } from "react";

const DEFAULT_IMAGE = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/feb690fdd_generated_image.png";
const SITE_NAME = "GAIN Power";

function setMeta(property, content, isName = false) {
  const attr = isName ? "name" : "property";
  let el = document.querySelector(`meta[${attr}="${property}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, property);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export default function PageMeta({ title, description, image, imageAlt }) {
  useEffect(() => {
    const fullTitle = title ? `${title} — ${SITE_NAME}` : SITE_NAME;
    const img = image || DEFAULT_IMAGE;
    const desc = description || "Grassroots Advocacy, Initiatives and Network — powering progressive infrastructure.";
    const altText = imageAlt || fullTitle;

    document.title = fullTitle;

    // OG
    setMeta("og:title", fullTitle);
    setMeta("og:description", desc);
    setMeta("og:image", img);
    setMeta("og:image:alt", altText);
    setMeta("og:site_name", SITE_NAME);
    setMeta("og:type", "website");

    // Twitter
    setMeta("twitter:card", "summary_large_image", true);
    setMeta("twitter:title", fullTitle, true);
    setMeta("twitter:description", desc, true);
    setMeta("twitter:image", img, true);
    setMeta("twitter:image:alt", altText, true);
    setMeta("twitter:domain", window.location.hostname, true);
  }, [title, description, image, imageAlt]);

  return null;
}