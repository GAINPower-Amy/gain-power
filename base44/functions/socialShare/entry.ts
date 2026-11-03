import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80";
const SITE_NAME = "GAIN Power";

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

Deno.serve(async (req) => {
  try {
    const url = new URL(req.url);
    const type = url.searchParams.get("type");
    const id = url.searchParams.get("id");
    const forwardedHost = req.headers.get("x-forwarded-host") || "";
    const allowedHosts = new Set(["gainpower.app", "www.gainpower.app", "gainpower.org", "www.gainpower.org"]);
    const candidateHost = forwardedHost.split(',')[0].trim().toLowerCase();
    const redirectOrigin = allowedHosts.has(candidateHost) ? `https://${candidateHost}` : "https://gainpower.org";
    
    let title = SITE_NAME;
    let description = "Grassroots Advocacy, Initiatives and Network - powering progressive infrastructure.";
    let image = DEFAULT_IMAGE;
    let imageAlt = title;
    let redirectUrl = redirectOrigin;

    if (type && id) {
      const base44 = createClientFromRequest(req);
      
      if (type === 'job') {
        const results = await base44.asServiceRole.entities.Job.filter({ id });
        if (results.length > 0 && results[0].status === 'published') {
          const item = results[0];
          title = `${item.title}${item.org_name ? ` - ${item.org_name}` : ""}`;
          description = item.description ? item.description.replace(/[#*>\-`\n]/g, " ").slice(0, 200).trim() : "Apply now on GAIN Power.";
          image = item.share_image || item.org_logo || DEFAULT_IMAGE;
          imageAlt = item.share_image_alt || item.title;
          
          const orgSlug = item.org_name ? item.org_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : 'company';
          const dateStr = item.published_at ? item.published_at.split('T')[0] : (item.created_date ? item.created_date.split('T')[0] : 'date');
          redirectUrl = item.slug ? `${redirectOrigin}/${orgSlug}/${dateStr}/${item.slug}` : `${redirectOrigin}/JobDetail?id=${item.id}`;
        }
      } else if (type === 'post') {
        const results = await base44.asServiceRole.entities.Post.filter({ id });
        if (results.length > 0 && results[0].status === 'published') {
          const item = results[0];
          title = `${item.title}${item.org_name ? ` - ${item.org_name}` : ""}`;
          description = item.body ? item.body.replace(/[#*>\-`\n]/g, " ").slice(0, 200).trim() : "Read on GAIN Power.";
          image = item.share_image || item.featured_image || DEFAULT_IMAGE;
          imageAlt = item.share_image_alt || item.title;
          redirectUrl = item.slug ? `${redirectOrigin}/PostDetail?slug=${item.slug}` : `${redirectOrigin}/PostDetail?id=${item.id}`;
        }
      } else if (type === 'org') {
        const results = await base44.asServiceRole.entities.Organization.filter({ id });
        if (results.length > 0 && results[0].status !== 'archived' && !['archived','removed'].includes(results[0].listing_status) && (results[0].listing_status === 'public' || results[0].status === 'approved')) {
          const item = results[0];
          title = item.org_name;
          description = item.about ? item.about.replace(/[#*>\-`\n]/g, " ").slice(0, 200).trim() : item.tagline || "";
          image = item.share_image || item.cover_image || item.logo || DEFAULT_IMAGE;
          imageAlt = item.org_name;
          redirectUrl = `${redirectOrigin}/org/${item.slug || item.id}`;
        }
      } else if (type === 'event') {
        const results = await base44.asServiceRole.entities.Event.filter({ id });
        if (results.length > 0 && results[0].status === 'published') {
          const item = results[0];
          title = item.title;
          description = item.description ? item.description.replace(/[#*>\-`\n]/g, " ").slice(0, 200).trim() : `Join us for ${item.title}`;
          image = item.share_image || item.featured_image || DEFAULT_IMAGE;
          imageAlt = item.title;
          redirectUrl = `${redirectOrigin}/EventDetail?id=${item.id}`;
        }
      } else if (type === 'guide') {
        const results = await base44.asServiceRole.entities.Guide.filter({ id });
        if (results.length > 0 && results[0].status === 'published') {
          const item = results[0];
          title = item.title;
          description = item.summary ? item.summary.replace(/[#*>\-`\n]/g, " ").slice(0, 200).trim() : `Read ${item.title}`;
          image = item.share_image || item.featured_image || DEFAULT_IMAGE;
          imageAlt = item.title;
          redirectUrl = `${redirectOrigin}/GuideDetail?id=${item.id}`;
        }
      } else if (type === 'article') {
        const results = await base44.asServiceRole.entities.ThoughtLeadership.filter({ id });
        if (results.length > 0 && results[0].status === 'published') {
          const item = results[0];
          title = item.title;
          description = item.excerpt ? item.excerpt.replace(/[#*>\-`\n]/g, " ").slice(0, 200).trim() : `Read ${item.title}`;
          image = item.featured_image || DEFAULT_IMAGE;
          imageAlt = item.title;
          redirectUrl = `${redirectOrigin}/ThoughtLeadershipDetail?id=${item.id}`;
        }
      } else if (type === 'member') {
        const results = await base44.asServiceRole.entities.MemberProfile.filter({ id });
        if (results.length > 0 && results[0].status === 'approved') {
          const item = results[0];
          title = item.full_name;
          description = item.bio ? item.bio.replace(/[#*>\-`\n]/g, " ").slice(0, 200).trim() : `View ${item.full_name}'s profile on GAIN Power.`;
          image = item.headshot || DEFAULT_IMAGE;
          imageAlt = item.full_name;
          // Canonical public profile URL — never the member's email address.
          redirectUrl = `${redirectOrigin}/profile/${encodeURIComponent(item.slug || item.id)}`;
        }
      }
    }

    const safeTitle = escapeHtml(title);
    const safeDescription = escapeHtml(description);
    const safeImage = escapeHtml(image);
    const safeImageAlt = escapeHtml(imageAlt);
    const safeRedirectUrl = escapeHtml(redirectUrl);
    const redirectScriptValue = JSON.stringify(redirectUrl).replace(/</g, '\\u003c');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${safeTitle}</title>
    
    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${safeRedirectUrl}" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDescription}" />
    <meta property="og:image" content="${safeImage}" />
    <meta property="og:image:alt" content="${safeImageAlt}" />
    <meta property="og:site_name" content="${SITE_NAME}" />

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:domain" content="${url.hostname}" />
    <meta name="twitter:url" content="${safeRedirectUrl}" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeDescription}" />
    <meta name="twitter:image" content="${safeImage}" />
    <meta name="twitter:image:alt" content="${safeImageAlt}" />
    
    <!-- Redirect -->
    <meta http-equiv="refresh" content="0;url=${safeRedirectUrl}">
    <script>
      window.location.replace(${redirectScriptValue});
    </script>
</head>
<body>
    <p>Redirecting you to <a href="${safeRedirectUrl}">${safeTitle}</a>...</p>
</body>
</html>`;

    return new Response(html, {
      headers: {
        "content-type": "text/html; charset=utf-8",
      },
    });

  } catch (error) {
    return new Response(`Error generating preview: ${error.message}`, { status: 500 });
  }
});