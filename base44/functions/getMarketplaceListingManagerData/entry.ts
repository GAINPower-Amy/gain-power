import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const EDIT_ROLES = new Set(['primary_admin', 'owner', 'admin', 'editor']);
const normalize = (value: unknown) => String(value || '').trim().toLowerCase();

const ORG_MANAGER_FIELDS = new Set([
  'id','org_name','slug','logo','cover_image','tagline','about','website','contact_email','show_contact_email',
  'scheduling_link','primary_location','remote_only','geography_scope','states_served','geography_regions',
  'availability_status','pricing_narrative','pricing_models','pricing_transparent','pricing_summary',
  'provider_market_position','progressive_clients_only','women_owned','black_owned','latino_owned','aapi_owned',
  'indigenous_owned','lgbtq_owned','veteran_owned','disability_owned','immigrant_owned','worker_owned',
  'majority_minority_owned','unionized_workforce','claim_status','listing_status','status','verification_status',
  'is_verified','marketplace_last_confirmed_at','marketplace_last_updated_at','marketplace_archived_for_staleness_at'
]);

const SERVICE_FIELDS = new Set([
  'id','provider_type','provider_org_id','provider_name','service_category_slug','capability_tag_slugs',
  'marketplace_tag_slugs','classification_status','classification_source','taxonomy_version','title','description',
  'pricing_model','starting_price','price_unit','buy_now_enabled','request_quote_enabled','contact_enabled',
  'availability_status','status','featured'
]);

const project = (record: Record<string, unknown>, fields: Set<string>) =>
  Object.fromEntries(Object.entries(record || {}).filter(([key]) => fields.has(key)));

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

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Authentication required' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const orgId = String(body?.org_id || '').trim().slice(0, 120);
    if (!orgId) return Response.json({ error: 'org_id is required' }, { status: 400 });

    const org = await base44.asServiceRole.entities.Organization.get(orgId).catch(() => null);
    if (!org) return Response.json({ error: 'Organization not found' }, { status: 404 });
    if (org.status === 'archived' || org.listing_status === 'removed') return Response.json({ error: 'This organization is not available for management' }, { status: 409 });

    const access = await resolveAccess(base44, user, orgId);
    if (!access.ok) return Response.json({ error: 'You do not have permission to manage this marketplace listing' }, { status: 403 });
    if (user.role !== 'admin' && org.claim_status !== 'approved') return Response.json({ error: 'GAIN administrator approval of the organization claim is required before marketplace management access is granted' }, { status: 403 });

    const services = await base44.asServiceRole.entities.ProviderService.filter({ provider_type: 'organization', provider_org_id: orgId }, 'title', 500);
    return Response.json({
      organization: project(org, ORG_MANAGER_FIELDS),
      services: services.map((service: any) => project(service, SERVICE_FIELDS)),
      access: { role: access.role, is_gain_admin: user.role === 'admin' },
    });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Unable to load marketplace listing manager' }, { status: 500 });
  }
});
