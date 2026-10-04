import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { url } = await req.json().catch(() => ({}));

    if (!url || !/^https?:\/\//.test(url)) {
      return Response.json({ error: 'Valid http(s) URL required' }, { status: 400 });
    }

    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(8000),
      redirect: 'follow',
    });

    if (!res.ok) {
      return Response.json({ error: 'Fetch failed: ' + res.status }, { status: 502 });
    }

    const ct = res.headers.get('content-type') || '';
    const hostname = (() => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; } })();

    if (!ct.includes('text/html')) {
      return Response.json({ url, title: hostname, description: null, image: null, site_name: hostname });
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

    // Resolve relative image URLs against the page URL
    if (image && !image.startsWith('http')) {
      try { image = new URL(image, url).href; } catch { image = null; }
    }

    return Response.json({ url, title, description, image, site_name: siteName });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}