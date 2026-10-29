// Program / series helpers for events.
// Events that share a `program` name are collected on /program/:programSlug.

export function programSlug(name) {
  return (name || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function programUrl(slug) {
  return `/program/${slug}`;
}

export function programFromSlug(slug) {
  return (slug || "")
    .split("-")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}