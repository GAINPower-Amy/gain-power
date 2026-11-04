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

/**
 * Normalize a user- or applicant-supplied web URL before it is STORED.
 *
 * Stored URL fields are rendered as anchors in admin panels and on public pages
 * long after submission, so the scheme has to be validated at the write boundary
 * rather than trusted at render time. Only absolute http(s) URLs are kept; a
 * javascript:, data:, vbscript: or bare-junk value becomes an empty string, so a
 * stored record can never later become a script-bearing href.
 *
 * Whitespace and control characters are stripped first: browsers ignore them
 * inside a scheme ("java\tscript:alert(1)"), so leaving them in would let a
 * payload pass a naive check and still execute when clicked.
 */
export function sanitizeWebUrl(value: unknown, maxLength = 1000): string {
  let raw = String(value ?? "").replace(/[\u0000-\u0020\u007f]+/g, "").slice(0, maxLength);
  if (!raw) return "";
  // A scheme-less entry like "linkedin.com/in/name" is a link the member meant to
  // share, not a payload: normalize it to https rather than discard it. Anything
  // that already carries a scheme is judged on that scheme alone.
  if (!/^[a-z][a-z0-9+.-]*:/i.test(raw) && !raw.startsWith("//")) {
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#].*)?$/i.test(raw)) raw = `https://${raw}`;
    else return "";
  }
  if (!/^https?:\/\//i.test(raw)) return "";
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    if (!parsed.hostname) return "";
    return parsed.toString();
  } catch {
    return "";
  }
}

// Hostnames / host patterns that must never be fetched server-side: loopback,
// private RFC1918 ranges, link-local (incl. cloud metadata 169.254.169.254),
// and local-only suffixes. Used as a fast pre-filter; assertPublicUrlResolvable
// does the authoritative check (incl. DNS resolution and IP-literal decoding).
const PRIVATE_HOST = /^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.|169\.254\.|\[::1\])/i;

/**
 * Convert an IPv4 dotted-quad (decimal, hex 0x.., or octal 0.. forms) to a 32-bit
 * unsigned integer, or null when it isn't a valid 4-part IPv4. Handles the
 * encoded-IP-literal bypasses (0x7f.0.0.1, 0177.0.0.1) that a string blocklist misses.
 */
function ipv4ToInt(host: string): number | null {
  const parts = host.split(".");
  if (parts.length !== 4) return null;
  let result = 0;
  for (const part of parts) {
    let n: number;
    if (/^0x[0-9a-f]+$/i.test(part)) n = parseInt(part, 16);
    else if (/^0[0-7]+$/.test(part)) n = parseInt(part, 8);
    else if (/^\d+$/.test(part)) n = parseInt(part, 10);
    else return null;
    if (!Number.isFinite(n) || n < 0 || n > 255) return null;
    result = (result * 256) + n;
  }
  return result >>> 0;
}

const IPV4_RANGES: Array<[number, number]> = [
  [0x7F000000, 0x7FFFFFFF], // 127.0.0.0/8 loopback
  [0x0A000000, 0x0AFFFFFF], // 10.0.0.0/8
  [0xAC100000, 0xAC1FFFFF], // 172.16.0.0/12
  [0xC0A80000, 0xC0A8FFFF], // 192.168.0.0/16
  [0xA9FE0000, 0xA9FEFFFF], // 169.254.0.0/16 link-local / cloud metadata
  [0x00000000, 0x00000000], // 0.0.0.0
  [0xC6120000, 0xC612FFFF], // 198.18.0.0/15 benchmarking
];

/**
 * Is this IP address private/loopback/link-local? Accepts IPv4 (incl. encoded
 * literal forms) and IPv6 (incl. ::1 and IPv4-mapped ::ffff:a.b.c.d).
 */
export function isPrivateIp(addr: string): boolean {
  const h = String(addr || "").trim().toLowerCase();
  if (!h) return true;
  // IPv6
  if (h.includes(":")) {
    if (h === "::1" || h === "::") return true;
    // IPv4-mapped IPv6: ::ffff:a.b.c.d  or  ::a.b.c.d
    const m = h.match(/^(?:::ffff:|::)(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/i);
    if (m) {
      const v = ipv4ToInt(m[1]);
      if (v !== null && IPV4_RANGES.some(([lo, hi]) => v >= lo && v <= hi)) return true;
    }
    // ULA fc00::/7, site-local fec0::/10 — best-effort prefix check
    if (/^f[cd][0-9a-f]{2}:/.test(h) || /^fec0:/.test(h)) return true;
    return false;
  }
  // IPv4 (decimal/hex/octal literal or dotted)
  const v = ipv4ToInt(h);
  if (v !== null) return IPV4_RANGES.some(([lo, hi]) => v >= lo && v <= hi);
  // Integer-decimal form (e.g. 2130706433 = 127.0.0.1)
  if (/^\d+$/.test(h)) {
    const n = Number(h);
    if (Number.isFinite(n) && n >= 0 && n <= 0xFFFFFFFF) {
      return IPV4_RANGES.some(([lo, hi]) => n >= lo && n <= hi);
    }
  }
  return false;
}

/**
 * Authoritative SSRF guard: scheme must be http(s), the hostname must be public
 * (not loopback/private/link-local, in any encoding), and a DNS A/AAAA lookup
 * must resolve to at least one public address with no private results — closing
 * the DNS-rebinding-to-private-host bypass. Fails closed (rejects) when DNS
 * lookup fails, so a transient resolver error blocks the fetch rather than
 * allowing a potentially-internal target.
 */
export async function assertPublicUrlResolvable(value: string): Promise<string | null> {
  const raw = String(value || "").trim();
  if (!/^https?:\/\//i.test(raw)) return null;
  let parsed: URL;
  try { parsed = new URL(raw); } catch { return null; }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  const hostname = parsed.hostname.replace(/^\[|\]$/g, ""); // strip IPv6 brackets
  if (!hostname) return null;
  // Reject IP literals that are private, in any encoding.
  if (isPrivateIp(hostname)) return null;
  // Non-IP hostnames: must be public by suffix rules, then verify via DNS.
  if (!/^\d+$/.test(hostname) && !hostname.includes(":") && ipv4ToInt(hostname) === null) {
    if (!isPublicHost(hostname)) return null;
    try {
      const [a, aaaa] = await Promise.allSettled([
        (Deno as any).resolveDns(hostname, "A"),
        (Deno as any).resolveDns(hostname, "AAAA"),
      ]);
      const addrs: string[] = [];
      if (a.status === "fulfilled") addrs.push(...(a.value || []));
      if (aaaa.status === "fulfilled") addrs.push(...(aaaa.value || []));
      if (addrs.length === 0) return null; // fail closed: nothing resolved
      if (addrs.some((ip) => isPrivateIp(ip))) return null; // private in result set
    } catch {
      return null; // fail closed on resolver error
    }
  }
  return raw;
}

/** Escape a string for safe use as a literal inside a MongoDB $regex. */
export function escapeRegex(s: string): string {
  return String(s || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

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