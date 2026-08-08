import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const VALID_ACTIONS = new Set(['grant', 'revoke']);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.email) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { app_key, scopes = [], action } = await req.json();
    if (typeof app_key !== 'string' || !app_key || !VALID_ACTIONS.has(action)) {
      return Response.json({ error: 'Invalid consent request' }, { status: 400 });
    }
    if (!Array.isArray(scopes) || scopes.some((scope) => typeof scope !== 'string')) {
      return Response.json({ error: 'Scopes must be a list of strings' }, { status: 400 });
    }

    const email = user.email.trim().toLowerCase();
    const apps = await base44.asServiceRole.entities.GAINConnectedApp.filter({ app_key });
    const app = apps[0];
    if (!app || !['pilot', 'active'].includes(app.status)) {
      return Response.json({ error: 'This app is not approved for GAIN ID' }, { status: 403 });
    }

    const requested = [...new Set(scopes)];
    const allowed = new Set(app.allowed_scopes || []);
    if (requested.some((scope) => !allowed.has(scope))) {
      return Response.json({ error: 'One or more permissions are not allowed for this app' }, { status: 400 });
    }
    if (app.partisan_warning_required && action === 'grant' && !requested.includes('partisan_participation')) {
      return Response.json({ error: 'Partisan consent acknowledgement is required' }, { status: 400 });
    }

    const identities = await base44.asServiceRole.entities.GAINIdentity.filter({ user_email: email, status: 'active' });
    if (!identities.length) {
      return Response.json({ error: 'Create your GAIN ID before managing consent' }, { status: 409 });
    }
    const identity = identities[0];
    const existing = await base44.asServiceRole.entities.GAINConsentGrant.filter({ user_email: email, app_key });
    const now = new Date().toISOString();
    const status = action === 'grant' ? 'granted' : 'revoked';
    const record = {
      gain_id: identity.gain_id,
      user_email: email,
      app_key,
      scopes: action === 'grant' ? requested : [],
      status,
      consent_version: '2026-08-08-v1',
      granted_at: action === 'grant' ? now : existing[0]?.granted_at,
      revoked_at: action === 'revoke' ? now : null,
    };

    let grant;
    if (existing.length) {
      grant = await base44.asServiceRole.entities.GAINConsentGrant.update(existing[0].id, record);
    } else {
      grant = await base44.asServiceRole.entities.GAINConsentGrant.create(record);
    }

    await base44.asServiceRole.entities.GAINAuditEvent.create({
      gain_id: identity.gain_id,
      subject_email: email,
      actor_email: email,
      app_key,
      event_type: action === 'grant' ? (existing.length ? 'consent_updated' : 'consent_granted') : 'consent_revoked',
      scopes: record.scopes,
      metadata: { consent_version: record.consent_version },
      occurred_at: now,
    });

    return Response.json({ consent: grant });
  } catch (error) {
    console.error('manageGAINConsent error:', error);
    return Response.json({ error: 'Unable to update consent' }, { status: 500 });
  }
});
