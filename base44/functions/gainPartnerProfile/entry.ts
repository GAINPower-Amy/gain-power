import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

// Server-to-server endpoint for the GAIN Power ATS (TalentFlow).
// Returns an explicit, consent-gated projection of a member's public profile.
// Never returns email, phone, resume, bio, employer, values_*, CRM, or admin fields.

const APP_KEY = 'gainpower_ats';
const CONSENT_VERSION = '2026-10-partner-v1';

const SCOPE_FIELDS: Record<string, string[]> = {
  basic_identity: ['full_name', 'headshot'],
  professional_profile: ['current_title', 'location', 'experience_level', 'open_to_work', 'linkedin_url', 'slug'],
  skills: ['skills', 'political_skills'],
};

function safeEqual(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const normEmail = (v: unknown) => String(v || '').trim().toLowerCase().slice(0, 254);

export default async function (req: Request) {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });

    // Fail closed: no secret configured means the endpoint is off.
    const expected = Deno.env.get('GAIN_PARTNER_SECRET') || '';
    if (!expected) return Response.json({ error: 'Partner integration not configured' }, { status: 503 });
    const provided = req.headers.get('x-gain-partner-secret') || '';
    if (!safeEqual(provided, expected)) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || '');
    const email = normEmail(body?.email);
    if (!['lookup', 'grant', 'revoke'].includes(action) || !email) {
      return Response.json({ error: 'Invalid request' }, { status: 400 });
    }

    const apps = await base44.asServiceRole.entities.GAINConnectedApp.filter({ app_key: APP_KEY }, null, 1);
    const app = apps[0];
    if (!app || !['pilot', 'active'].includes(app.status)) {
      return Response.json({ error: 'Partner app not enabled' }, { status: 403 });
    }
    const allowedScopes: string[] = Array.isArray(app.allowed_scopes) ? app.allowed_scopes : [];

    // Resolve exactly one active identity. Ambiguity is treated as "not linked".
    const identities = await base44.asServiceRole.entities.GAINIdentity.filter({ user_email: email, status: 'active' }, null, 2);
    if (identities.length !== 1 || !identities[0]?.gain_id) return Response.json({ linked: false });
    const gainId: string = identities[0].gain_id;

    const grants = await base44.asServiceRole.entities.GAINConsentGrant.filter({ gain_id: gainId, app_key: APP_KEY }, '-updated_date', 1);
    const grant = grants[0];

    if (action === 'grant') {
      const requested: string[] = Array.isArray(body?.scopes) ? body.scopes.map(String) : [];
      const scopes = requested.filter((s) => allowedScopes.includes(s));
      if (!scopes.length) return Response.json({ error: 'No valid scopes requested' }, { status: 400 });
      const fields = { gain_id: gainId, user_email: email, app_key: APP_KEY, scopes, status: 'granted', consent_version: CONSENT_VERSION, granted_at: new Date().toISOString(), revoked_at: null };
      if (grant) await base44.asServiceRole.entities.GAINConsentGrant.update(grant.id, fields);
      else await base44.asServiceRole.entities.GAINConsentGrant.create(fields);
      return Response.json({ ok: true, scopes });
    }

    if (action === 'revoke') {
      if (grant && grant.status === 'granted') {
        await base44.asServiceRole.entities.GAINConsentGrant.update(grant.id, { status: 'revoked', revoked_at: new Date().toISOString() });
      }
      return Response.json({ ok: true });
    }

    // lookup
    if (!grant || grant.status !== 'granted') return Response.json({ linked: true, consent_required: true });
    const grantedScopes: string[] = (Array.isArray(grant.scopes) ? grant.scopes : []).filter((s: string) => allowedScopes.includes(s));

    const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ gain_id: gainId }, null, 1);
    const profile = profiles[0];
    if (!profile || profile.status !== 'approved') return Response.json({ linked: true, consent_required: false, profile_available: false });

    const projection: Record<string, unknown> = {};
    for (const scope of grantedScopes) {
      for (const field of SCOPE_FIELDS[scope] || []) {
        if (profile[field] !== undefined) projection[field] = profile[field];
      }
    }
    return Response.json({ linked: true, consent_required: false, profile_available: true, gain_id: gainId, scopes: grantedScopes, profile: projection });
  } catch (error) {
    console.error('gainPartnerProfile error', (error as Error)?.message);
    return Response.json({ error: 'Internal error' }, { status: 500 });
  }
}
