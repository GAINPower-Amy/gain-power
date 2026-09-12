import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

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

    const records = await base44.asServiceRole.entities.MarketplaceShortlist.filter({ gain_id: identity.gain_id }, '-updated_at', 5);
    const record = records[0];
    return Response.json({ shortlist: record ? {
      id: record.id,
      list_name: record.list_name || 'My Marketplace Shortlist',
      organization_ids: Array.isArray(record.organization_ids) ? record.organization_ids : [],
      technology_product_ids: Array.isArray(record.technology_product_ids) ? record.technology_product_ids : [],
      updated_at: record.updated_at || record.updated_date || null,
    } : {
      id: null,
      list_name: 'My Marketplace Shortlist',
      organization_ids: [],
      technology_product_ids: [],
      updated_at: null,
    }});
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Unable to load shortlist' }, { status: 500 });
  }
}
