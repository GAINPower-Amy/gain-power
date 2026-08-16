import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.email) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const email = user.email.trim().toLowerCase();
    let identity = null;

    const byAuthUser = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
    if (byAuthUser.length) identity = byAuthUser[0];

    if (!identity) {
      const byPrimaryUser = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
      if (byPrimaryUser.length) identity = byPrimaryUser[0];
    }

    if (!identity) {
      const legacy = await base44.asServiceRole.entities.GAINIdentity.filter({ user_email: email });
      if (legacy.length) identity = legacy[0];
    }

    if (identity) {
      if (identity.status !== 'active') {
        return Response.json({ error: 'GAIN ID is not active' }, { status: 403 });
      }
      const authUserIds = Array.from(new Set([...(identity.auth_user_ids || []), user.id]));
      await base44.asServiceRole.entities.GAINIdentity.update(identity.id, {
        primary_user_id: identity.primary_user_id || user.id,
        auth_user_ids: authUserIds,
        identity_version: 2,
        last_login_at: new Date().toISOString(),
      });
      return Response.json({ identity: { gain_id: identity.gain_id, user_email: identity.user_email, display_name: identity.display_name, status: identity.status } });
    }

    const now = new Date().toISOString();
    identity = await base44.asServiceRole.entities.GAINIdentity.create({
      gain_id: crypto.randomUUID(),
      user_email: email,
      primary_user_id: user.id,
      auth_user_ids: [user.id],
      display_name: user.full_name || email.split('@')[0],
      status: 'active',
      identity_version: 2,
      last_login_at: now,
    });

    await base44.asServiceRole.entities.GAINAuditEvent.create({
      gain_id: identity.gain_id,
      subject_email: email,
      actor_email: email,
      event_type: 'identity_created',
      scopes: [],
      metadata: { identity_version: 2 },
      occurred_at: now,
    });

    return Response.json({ identity: { gain_id: identity.gain_id, user_email: email, display_name: identity.display_name, status: identity.status } }, { status: 201 });
  } catch (error) {
    console.error('ensureGAINIdentity error:', error);
    return Response.json({ error: 'Unable to initialize GAIN ID' }, { status: 500 });
  }
});
