// Shared anti-scraping guard for public (unauthenticated) backend endpoints.
// Two layers: (1) refuse known AI-training / bulk-collection bot signatures,
// (2) limit how many times a single IP can call a given public endpoint in a window.
// Every decision is recorded in PublicRequestLog so abnormal traffic is auditable.

const SCRAPER_SIGNATURES = [
  // AI training + answer-engine collectors
  "gptbot", "chatgpt-user", "oai-searchbot", "ccbot", "claudebot", "claude-web", "anthropic-ai",
  "bytespider", "perplexitybot", "amazonbot", "applebot-extended", "meta-externalagent",
  "facebookbot", "google-extended", "omgili", "omgilibot", "diffbot", "cohere-ai", "youbot",
  // SEO / data-resale crawlers
  "semrushbot", "ahrefsbot", "mj12bot", "dotbot", "dataforseo", "screaming frog", "serpstatbot",
  "blexbot", "megaindex", "linkdexbot", "seokicks", "rogerbot", "exabot", "petalbot",
  // Scraping frameworks, libraries and headless browsers
  "scrapy", "python-requests", "python-urllib", "httpx", "aiohttp", "curl/", "wget",
  "libwww-perl", "go-http-client", "okhttp", "java/", "node-fetch", "axios/", "request/",
  "puppeteer", "playwright", "headlesschrome", "phantomjs", "selenium", "scrapingbee",
  "apify", "luminati", "zyte", "octoparse", "parsehub", "import.io", "datanyze", "guzzle",
];

const SEARCH_CRAWLERS = ["googlebot", "bingbot", "duckduckbot", "slurp", "yandexbot", "baiduspider", "applebot"];

export const PUBLIC_DATA_HEADERS = {
  "X-Robots-Tag": "noindex, nofollow, noarchive, noai, noimageai",
};

export function getClientIp(req: Request): string {
  return (req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown")
    .split(",")[0]
    .trim()
    .slice(0, 60);
}

// Returns a human-readable reason when the caller looks automated, otherwise null.
export function detectScraper(req: Request, options: { allowSearchCrawlers?: boolean } = {}): string | null {
  const allowSearchCrawlers = options.allowSearchCrawlers === true;
  const ua = String(req.headers.get("user-agent") || "").trim().toLowerCase();
  if (!ua) return "missing-user-agent";
  if (SEARCH_CRAWLERS.some((signature) => ua.includes(signature))) {
    return allowSearchCrawlers ? null : "search-crawler";
  }
  const hit = SCRAPER_SIGNATURES.find((signature) => ua.includes(signature));
  return hit ? `scraper:${hit}` : null;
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
 * maxRequests is per IP, per requestType, inside windowMs.
 */
export async function enforcePublicAccess(
  base44: any,
  { req, requestType, maxRequests, windowMs, allowSearchCrawlers = false }: {
    req: Request;
    requestType: string;
    maxRequests: number;
    windowMs: number;
    allowSearchCrawlers?: boolean;
  }
): Promise<{ allowed: boolean; status: number; reason: string; ip: string }> {
  const ip = getClientIp(req);
  const botReason = detectScraper(req, { allowSearchCrawlers });
  if (botReason) {
    await logAttempt(base44, { request_type: requestType, ip_address: ip, identifier: botReason, blocked: true });
    return { allowed: false, status: 403, reason: botReason, ip };
  }

  const since = Date.now() - windowMs;
  const prior = await base44.asServiceRole.entities.PublicRequestLog.filter({ request_type: requestType, ip_address: ip });
  const recent = prior.filter((row: any) => new Date(row.created_date).getTime() > since);
  if (recent.length >= maxRequests) {
    await logAttempt(base44, { request_type: requestType, ip_address: ip, identifier: "rate-limited", blocked: true });
    return { allowed: false, status: 429, reason: "rate-limited", ip };
  }

  await logAttempt(base44, { request_type: requestType, ip_address: ip, identifier: "", blocked: false });
  return { allowed: true, status: 200, reason: "ok", ip };
}