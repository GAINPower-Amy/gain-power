import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { assertPublicUrlResolvable, assertPublicUrl, hostOf } from '../../shared/security.ts';

const FETCH_TIMEOUT_MS = 8000;
const MAX_REDIRECTS = 5;
const BROWSER_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
};

// Fetch a URL while refusing to follow redirects onto private/loopback hosts.
// Each hop is re-validated with the authoritative guard (hostname rules plus a
// fail-closed DNS lookup), so a hostname whose DNS resolves to 169.254.169.254
// or an RFC1918 address cannot be reached via rebinding.
async function safeFetch(target) {
  let current = await assertPublicUrlResolvable(target);
  if (!current) throw new Error('URL must point at a public host');
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    const res = await fetch(current, {
      headers: BROWSER_HEADERS,
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      redirect: 'manual',
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) throw new Error('Redirect without Location header');
      const next = (() => { try { return new URL(loc, current).toString(); } catch { return null; } })();
      const safeNext = next ? await assertPublicUrlResolvable(next) : null;
      if (!safeNext) throw new Error('Redirect target is not a public host');
      current = safeNext;
      continue;
    }
    return { res, finalUrl: current };
  }
  throw new Error('Too many redirects');
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { url } = await req.json().catch(() => ({}));

    // Validate scheme AND host (blocks private/loopback/link-local targets).
    if (!assertPublicUrl(url)) {
      return Response.json({ error: 'Valid public http(s) URL required' }, { status: 400 });
    }

    const { res, finalUrl } = await safeFetch(url).catch((e) => {
      throw new Error(e?.message || 'Fetch blocked');
    });

    if (!res.ok) {
      return Response.json({ error: 'Fetch failed: ' + res.status }, { status: 502 });
    }

    const ct = res.headers.get('content-type') || '';
    const hostname = hostOf(finalUrl) || hostOf(url) || url;

    if (!ct.includes('text/html')) {
      return Response.json({ url: finalUrl, title: hostname, description: null, image: null, site_name: hostname });
    }

    const html = await res.text();
    const head = html.slice(0, 60000);

    // Robust meta extractor: finds the <meta> tag containing the property/name, then pulls content from within it
    const getMeta = (prop) => {
      const tagRe = new RegExp('<meta[^>]*(?:property|name)=["\']' + prop + '["\'][^>]*>', 'i');
      const tagMatch = head.match(tagRe);
      if (!tagMatch) return null;
      const contentRe = /content=["']([^"']*)["']/i;
      const c = tagMatch[0].match(contentRe);
      return c?.[1]?.trim() || null;
    };

    const getTag = (tag) => {
      const re = new RegExp('<' + tag + '[^>]*>([^<]*)</' + tag + '>', 'i');
      const m = head.match(re);
      return m?.[1]?.trim() || null;
    };

    let title = getMeta('og:title') || getTag('title') || null;
    let description = getMeta('og:description') || getMeta('description') || getMeta('twitter:description') || null;
    let image = getMeta('og:image') || getMeta('twitter:image') || null;
    let siteName = getMeta('og:site_name') || hostname;

    // Resolve relative image URLs against the final (post-redirect) page URL
    if (image && !image.startsWith('http')) {
      try { image = new URL(image, finalUrl).href; } catch { image = null; }
    }

    return Response.json({ url: finalUrl, title, description, image, site_name: siteName });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}