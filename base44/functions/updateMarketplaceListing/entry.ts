import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const EDIT_ROLES = new Set(['primary_admin', 'owner', 'admin', 'editor']);
const PROFILE_FIELDS = new Set([
  'tagline','about','website','contact_email','show_contact_email','scheduling_link','primary_location','remote_only',
  'geography_scope','states_served','geography_regions','availability_status','pricing_narrative','pricing_models',
  'pricing_transparent','pricing_summary'
]);
const SERVICE_FIELDS = new Set([
  'service_category_slug','capability_tag_slugs','marketplace_tag_slugs','title','description','pricing_model',
  'starting_price','price_unit','buy_now_enabled','request_quote_enabled','contact_enabled','availability_status','status'
]);
const normalize = (value: unknown) => String(value || '').trim().toLowerCase();
const cleanString = (value: unknown, max = 5000) => typeof value === 'string' ? value.trim().slice(0, max) : value;

async function resolveAccess(base44: any, user: any, orgId: string) {
  if (user.role === 'admin') return { ok: true, gain_id: null, role: 'gain_admin' };
  let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id }, '-updated_date', 5);
  if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id }, '-updated_date', 5);
  const identity = identities.find((item: any) => item?.gain_id && item?.status !== 'inactive' && item?.status !== 'archived') || identities[0];
  if (!identity?.gain_id) return { ok: false };
  const verifiedEmails = await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, status: 'verified' }, null, 50);
  const emails = Array.from(new Set([identity.user_email, user.email, ...verifiedEmails.map((v: any) => v.email)].map(normalize).filter(Boolean)));
  const byGain = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, gain_id: identity.gain_id }, null, 20);
  const byAuth = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, auth_user_ids: user.id }, null, 20);
  const byEmail = (await Promise.all(emails.map((email) => base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, user_email: email }, null, 20)))).flat();
  const membership = [...byGain, ...byAuth, ...byEmail].find((m: any) => EDIT_ROLES.has(m.org_role));
  return membership ? { ok: true, gain_id: identity.gain_id, role: membership.org_role } : { ok: false };
}

function allowlist(source: Record<string, unknown>, fields: Set<string>) {
  const safe: Record<string, unknown> = {};
  for (const key of fields) {
    if (!Object.prototype.hasOwnProperty.call(source || {}, key)) continue;
    let value = source[key];
    if (typeof value === 'string') value = cleanString(value, key === 'about' || key === 'description' || key === 'pricing_narrative' ? 8000 : 1000);
    if (Array.isArray(value)) value = value.slice(0, 100).map((item) => typeof item === 'string' ? item.trim().slice(0, 200) : item);
    safe[key] = value;
  }
  return safe;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Authentication required' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const orgId = String(body?.org_id || '').trim().slice(0, 120);
    const action = String(body?.action || '').trim();
    if (!orgId || !['update_profile','upsert_service','archive_service'].includes(action)) return Response.json({ error: 'Valid org_id and action are required' }, { status: 400 });

    const org = await base44.asServiceRole.entities.Organization.get(orgId).catch(() => null);
    if (!org) return Response.json({ error: 'Organization not found' }, { status: 404 });
    if (org.status === 'archived' || org.listing_status === 'removed') return Response.json({ error: 'Archived or removed organizations cannot be edited' }, { status: 409 });

    const access = await resolveAccess(base44, user, orgId);
    if (!access.ok) return Response.json({ error: 'You do not have permission to manage this marketplace listing' }, { status: 403 });
    if (user.role !== 'admin' && org.claim_status !== 'approved') return Response.json({ error: 'GAIN administrator approval of the organization claim is required before edits are accepted' }, { status: 403 });

    const now = new Date().toISOString();

    if (action === 'update_profile') {
      const patch = allowlist(body?.profile || {}, PROFILE_FIELDS);
      if (!Object.keys(patch).length) return Response.json({ error: 'No editable profile fields supplied' }, { status: 400 });
      Object.assign(patch, {
        marketplace_last_updated_at: now,
        marketplace_last_confirmed_at: now,
        marketplace_freshness_tracking_started_at: now,
        marketplace_freshness_last_reminder_day: 0,
      });
      if (org.marketplace_archived_for_staleness_at) {
        patch.marketplace_archived_for_staleness_at = null;
        if (org.listing_status === 'archived') patch.listing_status = 'public';
      }
      await base44.asServiceRole.entities.Organization.update(orgId, patch);
      return Response.json({ success: true, updated_at: now });
    }

    const serviceId = String(body?.service_id || '').trim().slice(0, 120);
    if (action === 'archive_service') {
      if (!serviceId) return Response.json({ error: 'service_id is required' }, { status: 400 });
      const existing = await base44.asServiceRole.entities.ProviderService.get(serviceId).catch(() => null);
      if (!existing || existing.provider_type !== 'organization' || existing.provider_org_id !== orgId) return Response.json({ error: 'Service not found for this organization' }, { status: 404 });
      await base44.asServiceRole.entities.ProviderService.update(serviceId, { status: 'archived' });
      await base44.asServiceRole.entities.Organization.update(orgId, {
        marketplace_last_updated_at: now,
        marketplace_last_confirmed_at: now,
        marketplace_freshness_tracking_started_at: now,
        marketplace_freshness_last_reminder_day: 0,
      });
      return Response.json({ success: true, archived: true });
    }

    const incoming = allowlist(body?.service || {}, SERVICE_FIELDS);
    const categorySlug = String(incoming.service_category_slug || '').trim();
    const title = String(incoming.title || '').trim();
    if (!categorySlug || !title) return Response.json({ error: 'Service category and title are required' }, { status: 400 });
    const categories = await base44.asServiceRole.entities.ServiceCategory.filter({ slug: categorySlug, status: 'active' }, null, 2);
    const category = categories[0];
    if (!category || (Array.isArray(category.applies_to) && category.applies_to.length && !category.applies_to.includes('organization'))) return Response.json({ error: 'Invalid marketplace service category' }, { status: 400 });

    const requestedTagSlugs = Array.from(new Set([
      ...(Array.isArray(incoming.capability_tag_slugs) ? incoming.capability_tag_slugs : []),
      ...(Array.isArray(incoming.marketplace_tag_slugs) ? incoming.marketplace_tag_slugs : []),
    ].map((value: any) => String(value || '').trim()).filter(Boolean))).slice(0, 100);
    if (requestedTagSlugs.length) {
      const validTags = await base44.asServiceRole.entities.MarketplaceTag.filter({ slug: { $in: requestedTagSlugs }, status: 'active' }, null, 100);
      const validTagSlugs = new Set(validTags
        .filter((tag: any) => !Array.isArray(tag.applies_to) || !tag.applies_to.length || tag.applies_to.includes('organization'))
        .map((tag: any) => tag.slug));
      incoming.capability_tag_slugs = (Array.isArray(incoming.capability_tag_slugs) ? incoming.capability_tag_slugs : []).filter((slug: any) => validTagSlugs.has(slug));
      incoming.marketplace_tag_slugs = (Array.isArray(incoming.marketplace_tag_slugs) ? incoming.marketplace_tag_slugs : []).filter((slug: any) => validTagSlugs.has(slug));
    }
    if (incoming.starting_price == null || Number.isNaN(Number(incoming.starting_price))) delete incoming.starting_price;
    else incoming.starting_price = Math.max(0, Number(incoming.starting_price));

    const safeService: Record<string, unknown> = {
      ...incoming,
      provider_type: 'organization',
      provider_org_id: orgId,
      provider_name: org.org_name,
      classification_status: 'self_reported',
      classification_source: 'provider_profile',
      taxonomy_version: category.taxonomy_version || '2026.2',
      featured: false,
    };

    let service;
    if (serviceId) {
      const existing = await base44.asServiceRole.entities.ProviderService.get(serviceId).catch(() => null);
      if (!existing || existing.provider_type !== 'organization' || existing.provider_org_id !== orgId) return Response.json({ error: 'Service not found for this organization' }, { status: 404 });
      service = await base44.asServiceRole.entities.ProviderService.update(serviceId, safeService);
    } else {
      service = await base44.asServiceRole.entities.ProviderService.create(safeService);
    }

    await base44.asServiceRole.entities.Organization.update(orgId, {
      marketplace_last_updated_at: now,
      marketplace_last_confirmed_at: now,
      marketplace_freshness_tracking_started_at: now,
      marketplace_freshness_last_reminder_day: 0,
      ...(org.marketplace_archived_for_staleness_at ? { marketplace_archived_for_staleness_at: null, ...(org.listing_status === 'archived' ? { listing_status: 'public' } : {}) } : {}),
    });
    return Response.json({ success: true, service });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Unable to update marketplace listing' }, { status: 500 });
  }
});
