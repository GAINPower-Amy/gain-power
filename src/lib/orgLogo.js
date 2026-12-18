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

// Clearbit's free logo service was shut down, so the URLs it produced in bulk
// imports return nothing. They are skipped instead of rendering as broken.
function isDeadLogoHost(url) {
  try {
    return /(^|\.)logo\.clearbit\.com$/i.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

// A job carries the employer's logo but no website, so the logo's own host is
// the next best source for a site icon. Clearbit URLs keep the domain in the
// path, because that host itself is gone.
function domainFromLogo(url) {
  if (!isValidImageUrl(url)) return "";
  try {
    const parsed = new URL(url);
    if (isDeadLogoHost(url)) {
      const segment = parsed.pathname.split("/").filter(Boolean)[0] || "";
      return segment.includes(".") ? segment.toLowerCase() : "";
    }
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    return host.includes(".") ? host : "";
  } catch {
    return "";
  }
}

// Ordered image sources to try for one organization's logo.
export function orgLogoSources(org) {
  const sources = [];
  const stored = String(org?.logo ?? "").trim();
  if (isValidImageUrl(stored) && !isDeadLogoHost(stored)) sources.push(stored);
  const domain = websiteDomain(org) || domainFromLogo(stored);
  if (domain) {
    // The site's own icon. Google's favicon service answers a failed lookup
    // with a generic globe, which reads as a broken image on a card.
    sources.push(`https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`);
  }
  return sources;
}