// Shared anti-scraping guard for public (unauthenticated) backend endpoints.
//
// Two tiers:
//  - BLOCKED agents (AI-training collectors, SEO/data-resale crawlers, script HTTP
//    libraries) are refused outright — no human-facing feature needs them.
//  - RESTRICTED agents (headless browsers and automation frameworks) are allowed
//    through, but on a much smaller per-IP budget, so legitimate tooling still works
//    while bulk collection is not practical.
// Every decision is recorded in PublicRequestLog so abnormal traffic is auditable.

const BLOCKED_SIGNATURES = [
  // AI training + answer-engine collectors
  "gptbot", "chatgpt-user", "oai-searchbot", "ccbot", "claudebot", "claude-web", "anthropic-ai",
  "bytespider", "perplexitybot", "amazonbot", "applebot-extended", "meta-externalagent",
  "facebookbot", "google-extended", "omgili", "omgilibot", "diffbot", "cohere-ai", "youbot",
  "imagesiftbot", "timpibot", "ai2bot",
  // SEO / data-resale crawlers
  "semrushbot", "ahrefsbot", "mj12bot", "dotbot", "dataforseo", "screaming frog", "serpstatbot",
  "blexbot", "megaindex", "linkdexbot", "seokicks", "rogerbot", "exabot", "petalbot",
  // Scripting / bundling services
  "scrapingbee", "luminati", "zyte", "octoparse", "parsehub", "import.io", "datanyze",
  // Plain HTTP libraries — no in-browser feature uses these
  "scrapy", "python-requests", "python-urllib", "httpx", "aiohttp", "curl/", "wget",
  "libwww-perl", "go-http-client", "okhttp", "java/", "node-fetch", "axios/", "request/", "guzzle",
];

const RESTRICTED_SIGNATURES = [
  "headlesschrome", "puppeteer", "playwright", "phantomjs", "selenium", "jsdom",
  "chrome-lighthouse", "google web preview",
];

const SEARCH_CRAWLERS = ["googlebot", "bingbot", "duckduckbot", "slurp", "yandexbot", "baiduspider", "applebot"];

export const PUBLIC_DATA_HEADERS = {
  "X-Robots-Tag": "noindex, nofollow, noarchive, noai, noimageai",
};

// Accept only an IPv4/IPv6 literal. Anything else (hostnames, ports, arbitrary
// text, "unknown") is rejected so a crafted header can't widen a limiter bucket
// or poison the geo lookup.
function ipOnly(value: string): string | null {
  const v = String(value || "").trim().replace(/^\[|\]$/g, "");
  if (!v) return null;
  const isV4 = /^\d{1,3}(\.\d{1,3}){3}$/.test(v) && v.split(".").every((part) => Number(part) <= 255);
  const isV6 = v.includes(":") && /^[0-9a-fA-F:.]+$/.test(v);
  if (!isV4 && !isV6) return null;
  return v.slice(0, 60);
}

/**
 * The caller's IP address, taken from the trust boundary rather than from input.
 *
 * A client may put ANY value in X-Forwarded-For, and the platform edge (when it
 * forwards rather than replaces) APPENDS the address it actually saw, so the
 * FIRST entry is the one the attacker controls. Every rate limit, geo flag and
 * analytics dedup window keyed on it was therefore bypassable by rotating a
 * forged header. This reads the last hop instead — the entry added closest to us
 * — and prefers a single-value edge header when present. Values must be real IP
 * literals; when nothing trustworthy is present we return "unknown", which
 * collapses callers into one shared bucket (fails closed, never open).
 */
export function getClientIp(req: Request): string {
  const hops = String(req.headers.get("x-forwarded-for") || "").split(",");
  for (let i = hops.length - 1; i >= 0; i -= 1) {
    const candidate = ipOnly(hops[i]);
    if (candidate) return candidate;
  }
  return ipOnly(req.headers.get("x-real-ip") || "") || "unknown";
}

// Hard-block reason, or null when the caller may proceed.
export function detectScraper(req: Request, options: { allowSearchCrawlers?: boolean } = {}): string | null {
  const allowSearchCrawlers = options.allowSearchCrawlers === true;
  const ua = String(req.headers.get("user-agent") || "").trim().toLowerCase();
  if (!ua) return "missing-user-agent";
  if (SEARCH_CRAWLERS.some((signature) => ua.includes(signature))) {
    return allowSearchCrawlers ? null : "search-crawler";
  }
  const hit = BLOCKED_SIGNATURES.find((signature) => ua.includes(signature));
  return hit ? `scraper:${hit}` : null;
}

// Automation-browser signature, or null. These are allowed but tightly capped.
export function detectRestrictedAgent(req: Request): string | null {
  const ua = String(req.headers.get("user-agent") || "").trim().toLowerCase();
  return RESTRICTED_SIGNATURES.find((signature) => ua.includes(signature)) || null;
}

async function logAttempt(base44: any, row: Record<string, unknown>) {
  try {
    await base44.asServiceRole.entities.PublicRequestLog.create(row);
  } catch {
    // Logging must never block or fail a live request.
  }
}

/**
 * Gate a public endpoint. Returns { allowed } plus an HTTP status and reason when refused.
 * maxRequests applies per IP, per requestType, inside windowMs; restrictedMaxRequests
 * overrides it for headless/automation clients.
 */
export async function enforcePublicAccess(
  base44: any,
  { req, requestType, maxRequests, windowMs, restrictedMaxRequests, allowSearchCrawlers = false }: {
    req: Request;
    requestType: string;
    maxRequests: number;
    windowMs: number;
    restrictedMaxRequests?: number;
    allowSearchCrawlers?: boolean;
  }
): Promise<{ allowed: boolean; status: number; reason: string; ip: string }> {
  const ip = getClientIp(req);
  const botReason = detectScraper(req, { allowSearchCrawlers });
  if (botReason) {
    await logAttempt(base44, { request_type: requestType, ip_address: ip, identifier: botReason, blocked: true });
    return { allowed: false, status: 403, reason: botReason, ip };
  }

  const restricted = detectRestrictedAgent(req);
  const cap = restricted ? Math.min(restrictedMaxRequests ?? maxRequests, maxRequests) : maxRequests;

  // Read only the current window. Previously every historical row for this IP was
  // pulled on each public request (thousands, growing without bound), which made
  // ordinary page loads slower and slower until they timed out.
  const sinceIso = new Date(Date.now() - windowMs).toISOString();
  // Only served pulls consume the budget — refused attempts are already turned away
  // and must not eat into a legitimate caller's allowance. The cap is always well
  // below this limit, so a full page still means "at or over budget".
  // A failure to READ the history must not take down the endpoint it protects:
  // the limiter is a throttle, not an authorization check. Detection above has
  // already run, so an unreadable history just means "cannot count right now".
  let recentCount = 0;
  try {
    const recent = await base44.asServiceRole.entities.PublicRequestLog.filter({
      request_type: requestType,
      ip_address: ip,
      created_date: { $gte: sinceIso },
      blocked: { $ne: true },
    }, "-created_date", 300);
    recentCount = recent.length;
  } catch {
    recentCount = 0;
  }
  if (recentCount >= cap) {
    const identifier = restricted ? `rate-limited:${restricted}` : "rate-limited";
    await logAttempt(base44, { request_type: requestType, ip_address: ip, identifier, blocked: true });
    return { allowed: false, status: 429, reason: identifier, ip };
  }

  await logAttempt(base44, {
    request_type: requestType, ip_address: ip, identifier: restricted ? `restricted:${restricted}` : "", blocked: false,
  });
  return { allowed: true, status: 200, reason: "ok", ip };
}