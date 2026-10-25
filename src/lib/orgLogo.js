// Organization logos imported in bulk often point at image paths that the
// source site no longer serves, so the stored URL returns nothing. When that
// happens we fall back to the organization's own site icon, and only then to
// its initials.

const NOT_A_URL = new Set(["", "-", "n/a", "na", "none", "null", "undefined"]);

export function isValidImageUrl(value) {
  const raw = String(value ?? "").trim();
  if (NOT_A_URL.has(raw.toLowerCase())) return false;
  return /^https?:\/\//i.test(raw);
}

export function websiteDomain(org) {
  const raw = String(org?.website || "").trim();
  if (!raw) return "";
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    const host = url.hostname.replace(/^www\./i, "").toLowerCase();
    return host.includes(".") ? host : "";
  } catch {
    return "";
  }
}

// Ordered image sources to try for one organization's logo.
export function orgLogoSources(org) {
  const sources = [];
  if (isValidImageUrl(org?.logo)) sources.push(String(org.logo).trim());
  const domain = websiteDomain(org);
  if (domain) {
    sources.push(`https://www.google.com/s2/favicons?sz=128&domain=${encodeURIComponent(domain)}`);
  }
  return sources;
}