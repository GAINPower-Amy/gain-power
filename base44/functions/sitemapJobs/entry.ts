import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { enforcePublicAccess } from '../../shared/abuseGuard.ts';

// Public jobs sitemap for search engines (Google for Jobs discovery).
// Serves XML of all published job detail pages plus key landing pages.
// No auth: exposes only public, published job URLs — nothing sensitive.
// Submit this function's URL in Google Search Console as the jobs sitemap,
// and/or reference it from robots.txt via a Sitemap: line.

const SITE = "https://gainpower.app";

function esc(s: string): string {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Sitemaps are for search engines; refuse collectors and cap per-IP pulls.
    const guard = await enforcePublicAccess(base44, {
      req, requestType: "sitemap", maxRequests: 30, windowMs: 10 * 60 * 1000,
      restrictedMaxRequests: 5, allowSearchCrawlers: true,
    });
    if (!guard.allowed) {
      return new Response("<?xml version=\"1.0\"?><urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\"></urlset>", {
        status: guard.status,
        headers: { "Content-Type": "application/xml; charset=utf-8", "X-Robots-Tag": "noindex" },
      });
    }

    const jobs = await base44.asServiceRole.entities.Job.filter({ status: "published" }, "-published_at", 1000);

    const now = new Date().toISOString();
    const staticUrls = [
      { loc: `${SITE}/Jobs`, priority: "0.9", changefreq: "hourly" },
      { loc: `${SITE}/FindYourLane`, priority: "0.7", changefreq: "weekly" },
    ];

    const urls: string[] = [];
    for (const u of staticUrls) {
      urls.push(`<url><loc>${esc(u.loc)}</loc><lastmod>${now}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`);
    }
    for (const j of jobs) {
      const path = j.slug ? `/job/${encodeURIComponent(j.slug)}` : `/job/${encodeURIComponent(j.id)}`;
      const lastmod = j.updated_date || j.published_at || j.created_date || now;
      urls.push(`<url><loc>${esc(SITE + path)}</loc><lastmod>${esc(String(lastmod).slice(0, 10))}</lastmod><changefreq>daily</changefreq><priority>0.8</priority></url>`);
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;

    return new Response(xml, {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=1800",
      },
    });
  } catch (error) {
    console.error("sitemapJobs error:", error);
    return new Response("<?xml version=\"1.0\"?><urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\"></urlset>", {
      status: 200,
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    });
  }
});