import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const MAX_IDS = 5000;
const cleanId = (value: unknown) => String(value || '').trim().slice(0, 120);

const ORG_FIELDS = new Set([
  'id','org_name','slug','logo','cover_image','tagline','website','primary_location','remote_only',
  'geography_scope','states_served','geography_regions','women_owned','black_owned','latino_owned','aapi_owned',
  'lgbtq_owned','veteran_owned','provider_market_position','progressive_clients_only','is_verified','verification_status',
  'availability_status','status','listing_status','organization_status','marketplace_last_confirmed_at','marketplace_last_updated_at'
]);

const TECH_FIELDS = new Set([
  'id','name','slug','logo','vendor_org_id','vendor_name','tagline','description','website','category',
  'marketplace_tag_slugs','features','integrations','deployment_type','pricing_models','pricing_starting_at',
  'pricing_unit','pricing_transparent','pricing_summary','requires_annual_contract','minimum_commitment',
  'free_trial_available','demo_available','featured','status'
]);

function project(record: Record<string, unknown>, fields: Set<string>) {
  return Object.fromEntries(Object.entries(record || {}).filter(([key]) => fields.has(key)));
}

export default async function(req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const mode = body?.mode === 'technology_product' ? 'technology_product' : body?.mode === 'organization' ? 'organization' : null;
    if (!mode) return Response.json({ error: 'Unsupported marketplace provider type' }, { status: 400 });

    const ids = Array.from(new Set(
      (Array.isArray(body?.ids) ? body.ids : [])
        .slice(0, MAX_IDS)
        .map(cleanId)
        .filter(Boolean)
    ));

    if (!ids.length) return Response.json({ providers: [] });

    if (mode === 'organization') {
      const records = await base44.asServiceRole.entities.Organization.filter(
        { id: { $in: ids } },
        'org_name',
        Math.min(ids.length, MAX_IDS)
      );
      const providers = records
        .filter((record: any) => record.status !== 'archived' && record.listing_status !== 'archived' && record.listing_status !== 'removed')
        .filter((record: any) => record.listing_status === 'public' || record.status === 'approved')
        .map((record: any) => project(record, ORG_FIELDS));
      return Response.json({ providers });
    }

    const records = await base44.asServiceRole.entities.TechnologyProduct.filter(
      { id: { $in: ids }, status: 'approved' },
      'name',
      Math.min(ids.length, MAX_IDS)
    );
    return Response.json({ providers: records.map((record: any) => project(record, TECH_FIELDS)) });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Unable to load marketplace providers' }, { status: 500 });
  }
}
