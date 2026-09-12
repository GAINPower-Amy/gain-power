import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const cleanId = (value: unknown) => String(value || '').trim().slice(0, 120);

async function resolveGainIdentity(base44: any, user: any) {
  let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: { $in: [user.id] }, status: 'active' }, '-updated_date', 5);
  if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id, status: 'active' }, '-updated_date', 5);
  return identities[0] || null;
}

export default async function(req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const identity = await resolveGainIdentity(base44, user);
    if (!identity?.gain_id) return Response.json({ error: 'GAIN identity required' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const mode = body?.mode === 'technology_product' ? 'technology_product' : body?.mode === 'organization' ? 'organization' : null;
    const providerId = cleanId(body?.provider_id);
    if (!mode || !providerId) return Response.json({ error: 'Invalid shortlist request' }, { status: 400 });

    if (mode === 'organization') {
      const providers = await base44.asServiceRole.entities.Organization.filter({ id: providerId }, null, 1);
      const provider = providers[0];
      const allowed = provider && provider.status !== 'archived' && provider.listing_status !== 'archived' && provider.listing_status !== 'removed' && (provider.listing_status === 'public' || provider.status === 'approved');
      if (!allowed) return Response.json({ error: 'Marketplace provider not found' }, { status: 404 });
    } else {
      const products = await base44.asServiceRole.entities.TechnologyProduct.filter({ id: providerId, status: 'approved' }, null, 1);
      if (!products.length) return Response.json({ error: 'Marketplace product not found' }, { status: 404 });
    }

    const records = await base44.asServiceRole.entities.MarketplaceShortlist.filter({ gain_id: identity.gain_id }, '-updated_at', 5);
    let record = records[0];
    const organizationIds = Array.isArray(record?.organization_ids) ? [...record.organization_ids] : [];
    const technologyProductIds = Array.isArray(record?.technology_product_ids) ? [...record.technology_product_ids] : [];
    const target = mode === 'organization' ? organizationIds : technologyProductIds;
    const index = target.indexOf(providerId);
    let saved = false;
    if (index >= 0) {
      target.splice(index, 1);
    } else {
      if (target.length >= 100) return Response.json({ error: 'Shortlist limit reached' }, { status: 400 });
      target.push(providerId);
      saved = true;
    }

    const now = new Date().toISOString();
    if (record) {
      record = await base44.asServiceRole.entities.MarketplaceShortlist.update(record.id, {
        organization_ids: organizationIds,
        technology_product_ids: technologyProductIds,
        updated_at: now,
      });
    } else {
      record = await base44.asServiceRole.entities.MarketplaceShortlist.create({
        gain_id: identity.gain_id,
        list_name: 'My Marketplace Shortlist',
        organization_ids: organizationIds,
        technology_product_ids: technologyProductIds,
        updated_at: now,
      });
    }

    return Response.json({
      saved,
      shortlist: {
        id: record.id,
        list_name: record.list_name || 'My Marketplace Shortlist',
        organization_ids: organizationIds,
        technology_product_ids: technologyProductIds,
        updated_at: now,
      },
    });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Unable to update shortlist' }, { status: 500 });
  }
}
