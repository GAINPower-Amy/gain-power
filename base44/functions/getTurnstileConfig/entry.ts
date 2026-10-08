Deno.serve(async (_req) => {
  // Public by design: returns only the site key, and only when verification is fully configured.
  const siteKey = Deno.env.get('TURNSTILE_SITE_KEY');
  const secret = Deno.env.get('TURNSTILE_SECRET_KEY');
  if (!siteKey || !secret) return Response.json({ enabled: false });
  return Response.json({ enabled: true, site_key: siteKey });
});
