// Sanitize a user-supplied URL to a safe scheme.
// Returns the original URL if it uses http(s):, a protocol-relative "//..." form,
// or a same-origin relative path ("/rootscamp", "/employer-services"); otherwise null.
// Use this before passing user-controlled URLs to window.open() or href attributes
// to prevent javascript:/data: based DOM-XSS.
export function safeUrl(url) {
  if (typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  // Allow only http: and https: schemes (case-insensitive).
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  // Protocol-relative URLs (//example.com) resolve to the page scheme.
  if (trimmed.startsWith("//")) return trimmed;
  // Same-origin relative paths (e.g. "/rootscamp") — safe, can't carry a scheme.
  if (trimmed.startsWith("/")) return trimmed;
  return null;
}