import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const normalize = (value: unknown) => String(value || '').trim().toLowerCase();

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id || !user?.email) return Response.json({ error: 'Authentication required' }, { status: 401 });

    let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
    if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
    const identity = identities[0];
    if (!identity?.gain_id) return Response.json({ error: 'GAIN identity not initialized' }, { status: 409 });

    const body = await req.json();
    const data = body?.organization || body || {};
    if (!String(data.org_name || '').trim() || !String(data.org_type || '').trim()) {
      return Response.json({ error: 'Organization name and type are required' }, { status: 400 });
    }

    if (data.website) {
      const existing = await base44.asServiceRole.entities.Organization.filter({ website: data.website });
      if (existing.length) return Response.json({ error: 'An organization with this website already exists', existing_org_id: existing[0].id }, { status: 409 });
    }

    const safe = { ...data };
    delete safe.status;
    delete safe.listing_status;
    delete safe.claim_status;
    delete safe.is_verified;
    delete safe.verification_status;
    delete safe.stripe_customer_id;
    delete safe.stripe_subscription_id;
    safe.status = 'pending_approval';
    safe.listing_status = 'unlisted';
    safe.organization_status = safe.organization_status || 'unknown';
    safe.claim_status = 'unclaimed';
    safe.is_verified = false;
    safe.verification_status = 'unverified';

    const org = await base44.asServiceRole.entities.Organization.create(safe);
    const membership = await base44.asServiceRole.entities.OrgMembership.create({
      org_id: org.id,
      gain_id: identity.gain_id,
      auth_user_ids: identity.auth_user_ids || [user.id],
      user_email: normalize(user.email),
      org_role: 'primary_admin',
      is_public_team_member: false,
    });

    return Response.json({ success: true, organization: org, membership }, { status: 201 });
  } catch (error) {
    console.error('createManagedOrganization error:', error);
    return Response.json({ error: error?.message || 'Unable to create organization' }, { status: 500 });
  }
});