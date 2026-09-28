// Sanitize a user-supplied URL to a safe http(s) scheme.
// Returns the original URL if it uses http/https, otherwise null.
// Use this before passing user-controlled URLs to window.open() or href attributes
// to prevent javascript:/data: based DOM-XSS.
export function safeUrl(url) {
  if (typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  // Allow only http: and https: schemes (case-insensitive).
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  // Protocol-relative URLs (//example.com) are safe and resolve to the page scheme.
  if (trimmed.startsWith("//")) return trimmed;
  return null;
}