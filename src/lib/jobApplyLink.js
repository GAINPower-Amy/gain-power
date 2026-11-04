import { safeUrl } from "./safeUrl";

// Resolve an organization-supplied apply destination to a safe link.
// Returns only http(s) URLs (or same-origin paths, via safeUrl) or a well-formed
// mailto: address. Anything else — javascript:, data:, free-text instructions —
// yields null, so no untrusted value ever reaches window.open().
export function jobApplyLink(value) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return null;
  if (/^mailto:/i.test(raw)) {
    const address = raw.slice(7).split("?")[0].trim();
    return /^[^@\s<>"']+@[^@\s<>"']+\.[^@\s<>"']+$/.test(address) ? `mailto:${address}` : null;
  }
  // A bare email address in the apply field means "email us", not a URL.
  if (/^[^@\s/<>"']+@[^@\s/<>"']+\.[^@\s<>"']+$/.test(raw)) return `mailto:${raw}`;
  return safeUrl(raw);
}