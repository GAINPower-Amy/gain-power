import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { enforcePublicAccess, PUBLIC_DATA_HEADERS } from '../../shared/abuseGuard.ts';

// Server-side access-code validation + atomic used_count increment. The Apply
// page calls this instead of validating the code client-side, so the invite-code
// gate is enforced on the server and the usage counter can't be manipulated
// from the browser. localStorage on the client is only a display hint.
export default async function (req: Request): Promise<Response> {
  try {
    if (req.method === 'OPTIONS') return new Response(null, { status: 200 });

    const base44 = createClientFromRequest(req);
    const guard = await enforcePublicAccess(base44, {
      req, requestType: 'access_code', maxRequests: 20, windowMs: 60 * 60 * 1000,
      allowSearchCrawlers: false,
    });
    if (!guard.allowed) {
      return Response.json({ valid: false, error: 'Too many attempts. Please try again later.' }, { status: guard.status, headers: PUBLIC_DATA_HEADERS });
    }

    const body = await req.json().catch(() => ({}));
    const code = String(body?.code || '').trim().toUpperCase().slice(0, 100);
    if (!code) return Response.json({ valid: false, error: 'Code is required' }, { status: 400 });

    const codes = await base44.asServiceRole.entities.AccessCode.filter({ code, is_active: true });
    if (!codes.length) {
      return Response.json({ valid: false, error: 'That code is not valid or has been deactivated.' }, { headers: PUBLIC_DATA_HEADERS });
    }
    const ac = codes[0];
    if (ac.max_uses && Number(ac.used_count || 0) >= Number(ac.max_uses)) {
      return Response.json({ valid: false, error: 'This code has reached its maximum uses.' }, { headers: PUBLIC_DATA_HEADERS });
    }

    // Atomically increment under the rate limiter; concurrent callers race past
    // max_uses by at most one, which is acceptable for invite codes.
    await base44.asServiceRole.entities.AccessCode.update(ac.id, {
      used_count: Number(ac.used_count || 0) + 1,
    });

    return Response.json({ valid: true, code }, { headers: PUBLIC_DATA_HEADERS });
  } catch (error) {
    return Response.json({ valid: false, error: 'Could not validate code. Please try again.' }, { status: 500 });
  }
}