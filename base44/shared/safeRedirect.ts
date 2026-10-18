/**
 * Trusted-redirect helper for Stripe checkout return URLs.
 *
 * Client-supplied return/success URLs must never be handed to Stripe as-is:
 * an attacker could point them at their own domain and use the post-payment
 * redirect for phishing (CWE-601, open redirect). Every redirect target is
 * rebuilt from the request's own origin, and only when that origin is a
 * recognized GAIN Power host — otherwise the canonical published origin is used.
 */

const APP_ID = "698df6f8e4033c78a98bc691";
const CANONICAL_ORIGIN = "https://gainpower.org";
const TRUSTED_HOSTS = new Set([
  "gain-org-link.base44.app",
  "gainpower.org",
  "www.gainpower.org",
  "gainpower.app",
  "www.gainpower.app",
]);

function trustedOrigin(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(String(value).trim());
    if (url.protocol !== "https:") return null;
    const host = url.hostname.toLowerCase();
    if (TRUSTED_HOSTS.has(host)) return url.origin;
    // Platform preview host for this app, e.g. preview-sandbox--<app id>.base44.app
    if (host.endsWith(".base44.app") && host.includes(APP_ID)) return url.origin;
  } catch {
    // malformed input is never trusted
  }
  return null;
}

/** Origin checkout redirects may be built on, given the request's Origin header. */
export function trustedRequestOrigin(originHeader?: string | null): string {
  return trustedOrigin(originHeader) ?? CANONICAL_ORIGIN;
}

/**
 * Build a Stripe success/cancel URL from a client-supplied value.
 * Only the path and query of `candidate` are honored, and only when it points at
 * a trusted origin; anything else falls back to `fallbackPath` on the trusted origin.
 */
export function safeReturnUrl(
  candidate: string | null | undefined,
  originHeader: string | null | undefined,
  fallbackPath: string,
): string {
  const base = trustedRequestOrigin(originHeader);
  const fallback = fallbackPath.startsWith("/") ? fallbackPath : `/${fallbackPath}`;
  const raw = typeof candidate === "string" ? candidate.trim() : "";
  if (!raw) return `${base}${fallback}`;
  try {
    const url = new URL(raw, base);
    if (!trustedOrigin(url.origin)) return `${base}${fallback}`;
    const path = `${url.pathname}${url.search}`;
    // Origin-only values keep the intended fallback path.
    return path === "" || path === "/" ? `${base}${fallback}` : `${base}${path}`;
  } catch {
    return `${base}${fallback}`;
  }
}