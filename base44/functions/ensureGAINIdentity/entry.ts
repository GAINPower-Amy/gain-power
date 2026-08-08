import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.email) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const email = user.email.trim().toLowerCase();
    const existing = await base44.asServiceRole.entities.GAINIdentity.filter({ user_email: email });
    if (existing.length > 0) {
      const identity = existing[0];
      if (identity.status !== 'active') {
        return Response.json({ error: 'GAIN ID is not active' }, { status: 403 });
      }
      await base44.asServiceRole.entities.GAINIdentity.update(identity.id, {
        last_login_at: new Date().toISOString(),
      });
      return Response.json({ identity: { gain_id: identity.gain_id, user_email: email, display_name: identity.display_name, status: identity.status } });
    }

    const now = new Date().toISOString();
    const identity = await base44.asServiceRole.entities.GAINIdentity.create({
      gain_id: crypto.randomUUID(),
      user_email: email,
      display_name: user.full_name || email.split('@')[0],
      status: 'active',
      identity_version: 1,
      last_login_at: now,
    });

    await base44.asServiceRole.entities.GAINAuditEvent.create({
      gain_id: identity.gain_id,
      subject_email: email,
      actor_email: email,
      event_type: 'identity_created',
      scopes: [],
      metadata: { identity_version: 1 },
      occurred_at: now,
    });

    return Response.json({ identity: { gain_id: identity.gain_id, user_email: email, display_name: identity.display_name, status: identity.status } }, { status: 201 });
  } catch (error) {
    console.error('ensureGAINIdentity error:', error);
    return Response.json({ error: 'Unable to initialize GAIN ID' }, { status: 500 });
  }
});
