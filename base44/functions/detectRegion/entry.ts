import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { enforcePublicAccess, getClientIp, PUBLIC_DATA_HEADERS } from '../../shared/abuseGuard.ts';

// Public region detection for the login/register geo gate. Returns the
// visitor's country (ISO-2), friendly country name, and whether it is in the
// standard served region. Mirrors the geo logic in submitAccessApplication so
// the gate and the application form agree on what "foreign" means.
const STANDARD_REGIONS = ['US', 'RW'];

export default async function (req: Request): Promise<Response> {
  try {
    if (req.method === 'OPTIONS') return new Response(null, { status: 200 });

    const base44 = createClientFromRequest(req);
    const guard = await enforcePublicAccess(base44, {
      req, requestType: 'registration_eligibility', maxRequests: 20, windowMs: 60 * 60 * 1000,
      allowSearchCrawlers: true,
    });
    if (!guard.allowed) {
      return Response.json({ allowed: false, country: '', country_name: '', reason: 'Too many requests. Please try again later.' }, { status: guard.status, headers: PUBLIC_DATA_HEADERS });
    }

    // Shared guard: the geo decision must not be steerable by a forged header.
    const ip = getClientIp(req);

    let country = '';
    let country_name = '';
    if (ip && ip !== 'unknown') {
      try {
        const geoRes = await fetch(`https://ipwho.is/${ip}`, { signal: AbortSignal.timeout(8000) });
        if (geoRes.ok) {
          const geo = await geoRes.json();
          if (geo && geo.success !== false && geo.country_code) {
            country = String(geo.country_code).toUpperCase().slice(0, 2);
            country_name = String(geo.country || geo.country_name || country).slice(0, 80);
          }
        }
      } catch {
        // geo lookup is best-effort; never block on it
      }
    }

    // Only a positively detected foreign country triggers the gate. An empty
    // country (geo service failed, rate-limited, or unknown IP) must fail open —
    // the geo gate is a UX filter, never a hard block, and a failed lookup must
    // not lock out US visitors.
    const allowed = !country || STANDARD_REGIONS.includes(country);
    return Response.json({ allowed, country, country_name, ip }, { headers: PUBLIC_DATA_HEADERS });
  } catch (error) {
    return Response.json({ allowed: true, country: '', country_name: '', error: 'Could not determine region.' }, { status: 500, headers: PUBLIC_DATA_HEADERS });
  }
}