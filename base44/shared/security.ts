// Shared security helpers used by backend functions.
// Keep this module dependency-free so it imports cleanly from any entry.ts.

/**
 * HTML-escape a value for safe interpolation into HTML email bodies / pages.
 * Mirrors the local escapeHtml helpers that already exist in socialShare and
 * notifyWaitlistSignup; extracted here so new code imports one copy.
 */
export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Hostnames / host patterns that must never be fetched server-side: loopback,
// private RFC1918 ranges, link-local (incl. cloud metadata 169.254.169.254),
// and local-only suffixes. Same baseline as fetchProviderBrandAssets.
const PRIVATE_HOST = /^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.|169\.254\.|\[::1\])/i;

/**
 * Return the lowercased hostname of a URL (without leading www.), or '' if the
 * value is not a parseable http(s) URL.
 */
export function hostOf(value: string): string {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    return parsed.hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

/**
 * Is this host safe for the backend to fetch? Rejects empty, private/loopback/
 * link-local hosts, and .local/.internal suffixes. Mirrors fetchProviderBrandAssets.
 */
export function isPublicHost(host: string): boolean {
  const h = String(host || "").toLowerCase();
  if (!h) return false;
  if (PRIVATE_HOST.test(h)) return false;
  if (h.endsWith(".local") || h.endsWith(".internal")) return false;
  // Bare IPs are allowed only if they are not private; PRIVATE_HOST already
  // covers the private IPv4 ranges. Require a dot so single-label hosts fail.
  if (!h.includes(".")) return false;
  return true;
}

/**
 * Validate that a URL is an http(s) URL pointing at a public host. Returns the
 * normalized URL string when safe, or null when the host is private/unusable.
 */
export function assertPublicUrl(value: string): string | null {
  const raw = String(value || "").trim();
  if (!/^https?:\/\//i.test(raw)) return null;
  const host = hostOf(raw);
  if (!isPublicHost(host)) return null;
  return raw;
}