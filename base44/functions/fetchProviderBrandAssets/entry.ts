import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { listAllRecords } from '../../shared/listAll.ts';

// Reads a firm's own website and returns the branding an admin listing needs:
// cover image (social/OG image), logo (touch icon, schema.org logo, or icon),
// display name and one-line description. Admin-only; used by the bulk firm import.
// No writes happen here — the admin reviews the results before anything is saved.

const MAX_TARGETS = 10;
const FETCH_TIMEOUT_MS = 7000;
const MAX_HTML_CHARS = 500000;
const BOT_UA = 'GAINPowerBot/1.0 (+https://gainpower.org)';
const BROWSER_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

const PRIVATE_HOST = /^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.|169\.254\.|\[::1\])/i;

function hostOf(value) {
  try {
    return new URL(value).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
}

function normalizeSiteUrl(value) {
  const raw = String(value || '').trim();
  if (!raw) return null;
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw.replace(/^\/\//, '')}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (!host.includes('.') || PRIVATE_HOST.test(host) || host.endsWith('.local') || host.endsWith('.internal')) return null;
    parsed.hash = '';
    return parsed.toString();
  } catch {
    return null;
  }
}

function decodeEntities(value) {
  return String(value || '')
    .replace(/&amp;/gi, '&')
    .replace(/&#0?38;/g, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

function absolutize(value, base) {
  const cleaned = decodeEntities(value).trim();
  if (!cleaned || /^data:/i.test(cleaned)) return null;
  if (/^https:\/\//i.test(cleaned)) return cleaned;
  if (/^http:\/\//i.test(cleaned)) return cleaned.replace(/^http:\/\//i, 'https://');
  try {
    return new URL(cleaned, base).toString().replace(/^http:\/\//i, 'https://');
  } catch {
    return null;
  }
}

function readMetaTags(html) {
  const map = new Map();
  const tagRe = /<meta\b[^>]*>/gi;
  let match;
  while ((match = tagRe.exec(html))) {
    const tag = match[0];
    const key = (tag.match(/\b(?:property|name)\s*=\s*["']([^"']+)["']/i) || [])[1];
    const content = (tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i) || [])[1];
    if (!key || content == null) continue;
    const normalized = key.trim().toLowerCase();
    if (!map.has(normalized)) map.set(normalized, decodeEntities(content).trim());
  }
  return map;
}

function readIcons(html, base) {
  const icons = [];
  const tagRe = /<link\b[^>]*>/gi;
  let match;
  while ((match = tagRe.exec(html))) {
    const tag = match[0];
    const rel = ((tag.match(/\brel\s*=\s*["']([^"']+)["']/i) || [])[1] || '').toLowerCase();
    if (!rel.includes('icon')) continue;
    const href = (tag.match(/\bhref\s*=\s*["']([^"']+)["']/i) || [])[1];
    const url = href ? absolutize(href, base) : null;
    if (!url) continue;
    const sizesAttr = (tag.match(/\bsizes\s*=\s*["']([^"']+)["']/i) || [])[1] || '';
    const size = Math.max(0, ...sizesAttr.split(/\s+/).map((part) => parseInt(part, 10) || 0));
    icons.push({ url, size, rel, apple: rel.includes('apple') });
  }
  return icons;
}

function readSchemaLogo(html) {
  const objectLogo = html.match(/"logo"\s*:\s*\{[^}]*?"url"\s*:\s*"([^"]+)"/i);
  if (objectLogo) return objectLogo[1];
  const plainLogo = html.match(/"logo"\s*:\s*"([^"]+)"/i);
  return plainLogo ? plainLogo[1] : null;
}

function readLogoImageTag(html, base) {
  const tagRe = /<img\b[^>]*>/gi;
  let match;
  while ((match = tagRe.exec(html))) {
    const tag = match[0];
    const marker = (tag.match(/\b(?:alt|class|id)\s*=\s*["']([^"']*logo[^"']*)["']/i) || [])[1];
    if (!marker) continue;
    const src = (tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i) || [])[1];
    const url = src ? absolutize(src, base) : null;
    if (url) return url;
  }
  return null;
}

const IMAGE_SKIP = /(logo|icon|favicon|sprite|avatar|placeholder|spinner|loader|pixel|beacon|track)/i;

// Wix-style CDNs crop on the fly, so a small social square can still be served large.
function upgradeCdnSize(url) {
  if (!/static\.wixstatic\.com\/media\//i.test(url) || !/\/v1\/fill\//i.test(url)) return url;
  return url.replace(/\/v1\/fill\/[^/]+\//i, '/v1/fill/w_1600,h_700,al_c,q_85/');
}

function widthHint(value) {
  const match =
    String(value || '').match(/[?&/]w_(\d+)/i) ||
    String(value || '').match(/[?&]width=(\d+)/i) ||
    String(value || '').match(/(\d{2,5})w(?=["'\s]|$)/i);
  return match ? parseInt(match[1], 10) : 0;
}

// Wide images already on the page — used when the social card is missing or is a small square.
function collectWideImages(html, base) {
  const found = new Map();
  const add = (raw, hint) => {
    const url = absolutize(raw, base);
    if (!url || /\.svg($|\?)/i.test(url) || /\.gif($|\?)/i.test(url)) return;
    if (IMAGE_SKIP.test(url.split('?')[0])) return;
    const width = hint || widthHint(url);
    if (!found.has(url) || width > found.get(url)) found.set(url, width);
  };

  let match;
  const attrRe = /(?:src|data-src|data-image|srcset|content)=["']([^"']+)["']/gi;
  while ((match = attrRe.exec(html))) {
    for (const part of match[1].split(',')) {
      const candidate = part.trim().split(/\s+/)[0];
      if (candidate) add(candidate, widthHint(part));
    }
  }

  const styleRe = /url\((['"]?)([^'")]+)\1\)/gi;
  while ((match = styleRe.exec(html))) add(match[2], 0);

  // Image URLs anywhere on the page — lazy-load manifests and embedded JSON keep
  // the real hero images out of the visible markup.
  // Keep any resize transform that follows the extension — that is where the real width lives.
  const urlRe = /https?:\/\/[^"'\\\s)]+?\.(?:png|jpe?g|webp)(?:\/[^"'\\\s)]*)?(?:\?[^"'\\\s)]*)?/gi;
  while ((match = urlRe.exec(html))) add(match[0], 0);

  return [...found.entries()]
    .filter(([, width]) => width >= 400)
    .sort((a, b) => b[1] - a[1]);
}

function cleanTitle(title) {
  const trimmed = String(title || '').replace(/\s+/g, ' ').trim();
  if (!trimmed) return '';
  const first = trimmed.split(/\s+[|\u2013\u2014-]\s+/)[0].trim();
  return first.length >= 2 && first.length <= 60 ? first : trimmed.slice(0, 60);
}

async function fetchHtml(url, userAgent) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': userAgent,
        Accept: 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
    const body = response.ok ? (await response.text()).slice(0, MAX_HTML_CHARS) : '';
    return { response, body };
  } finally {
    clearTimeout(timer);
  }
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Authentication required' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Admin access required' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const incoming = Array.isArray(body?.targets) ? body.targets : body?.website ? [{ name: body.name, website: body.website }] : [];
    const targets = incoming.slice(0, MAX_TARGETS);
    if (!targets.length) return Response.json({ error: 'No websites provided' }, { status: 400 });

    const existingOrgs = await listAllRecords(base44.asServiceRole.entities.Organization);
    const orgByDomain = {};
    for (const org of existingOrgs) {
      const domain = hostOf(org.website || '');
      if (domain && !orgByDomain[domain]) orgByDomain[domain] = org;
    }

    const results = [];
    for (const target of targets) {
      const label = String(target?.name || '').trim();
      const siteUrl = normalizeSiteUrl(target?.website);
      if (!siteUrl) {
        results.push({ input: String(target?.website || ''), name: label, status: 'error', error: 'Not a usable public website address' });
        continue;
      }

      const domain = hostOf(siteUrl);
      const existing = orgByDomain[domain];
      const base = {
        input: String(target?.website || '').trim(),
        website: siteUrl,
        domain,
        claimed_name: label,
        existing_org_id: existing?.id || '',
        existing_org_name: existing?.org_name || '',
      };

      try {
        let attempt = await fetchHtml(siteUrl, BOT_UA);
        if (!attempt.response.ok) {
          const retry = await fetchHtml(siteUrl, BROWSER_UA);
          if (retry.response.ok || !attempt.body) attempt = retry;
        }
        const finalUrl = attempt.response.url || siteUrl;
        const finalHost = hostOf(finalUrl);
        if (PRIVATE_HOST.test(finalHost) || !finalHost.includes('.')) {
          results.push({ ...base, status: 'error', error: 'Site redirected somewhere we cannot read' });
          continue;
        }
        const html = attempt.body;
        const httpStatus = attempt.response.status;
        if (!html) {
          results.push({ ...base, status: 'error', http_status: httpStatus, error: `Site returned ${httpStatus}` });
          continue;
        }

        const meta = readMetaTags(html);
        const icons = readIcons(html, finalUrl);
        const appleIcons = icons.filter((icon) => icon.apple).sort((a, b) => b.size - a.size);
        const plainIcons = icons
          .filter((icon) => !icon.apple && !/\.ico($|\?)/i.test(icon.url) && !/\.ico$/i.test(icon.url))
          .sort((a, b) => b.size - a.size);
        const anyIcons = icons.filter((icon) => !icon.apple).sort((a, b) => b.size - a.size);

        const logo =
          absolutize(readSchemaLogo(html) || '', finalUrl) ||
          appleIcons[0]?.url ||
          plainIcons[0]?.url ||
          absolutize(meta.get('og:logo') || '', finalUrl) ||
          anyIcons[0]?.url ||
          readLogoImageTag(html, finalUrl) ||
          '';

        const socialImage =
          absolutize(meta.get('og:image:secure_url') || '', finalUrl) ||
          absolutize(meta.get('og:image') || '', finalUrl) ||
          absolutize(meta.get('twitter:image') || '', finalUrl) ||
          absolutize(meta.get('twitter:image:src') || '', finalUrl) ||
          '';
        const wideImage = collectWideImages(html, finalUrl)[0]?.[0] || '';
        const cover = (socialImage && widthHint(socialImage) >= 600 ? socialImage : wideImage || upgradeCdnSize(socialImage)) || '';

        const siteName = meta.get('og:site_name') || '';
        const rawTitle = ((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '').trim();
        const name = label || decodeEntities(siteName).trim() || cleanTitle(decodeEntities(rawTitle)) || domain;
        const rawTagline = (meta.get('og:description') || meta.get('description') || meta.get('twitter:description') || '')
          .replace(/\s+/g, ' ')
          .trim();
        // Sites often repeat the brand name in the description slot — that is not a description.
        const tagline =
          rawTagline.length >= 20 && rawTagline.toLowerCase() !== name.toLowerCase()
            ? rawTagline.slice(0, 300)
            : '';

        results.push({
          ...base,
          name,
          tagline,
          logo,
          cover,
          http_status: httpStatus,
          status: 'ok',
          warning: httpStatus !== 200 ? `Site returned ${httpStatus}` : '',
        });
      } catch (error) {
        results.push({
          ...base,
          name: label || domain,
          status: 'error',
          error: error?.name === 'AbortError' ? 'Site took too long to respond' : 'Could not read this site',
        });
      }
    }

    return Response.json({ results });
  } catch (error) {
    console.error('fetchProviderBrandAssets error:', error);
    return Response.json({ error: 'Unable to read those websites right now' }, { status: 500 });
  }
}