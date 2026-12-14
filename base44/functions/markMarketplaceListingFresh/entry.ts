import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { filterOwnMemberships } from '../../shared/orgAccess.ts';

const MANAGER_ROLES = new Set(['primary_admin', 'owner', 'admin', 'editor']);
const normalize = (value: unknown) => String(value || '').trim().toLowerCase();

async function resolveIdentity(base44: any, user: any) {
  let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id }, '-updated_date', 5);
  if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id }, '-updated_date', 5);
  // Identity statuses are active, suspended and deleted: suspended and deleted cannot act.
  return identities.find((item: any) => item?.gain_id && item?.status !== 'suspended' && item?.status !== 'deleted') || null;
}

async function canManage(base44: any, user: any, identity: any, orgId: string) {
  if (user?.role === 'admin') return true;
  const matches: any[] = [];
  if (identity?.gain_id) matches.push(...await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, gain_id: identity.gain_id }, null, 20));
  matches.push(...await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, auth_user_ids: user.id }, null, 20));
  const verifiedEmails = identity?.gain_id ? await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, status: 'verified' }, null, 20) : [];
  const emails = Array.from(new Set([user.email, identity?.user_email, ...verifiedEmails.map((v: any) => v.email)].map(normalize).filter(Boolean)));
  for (const email of emails) matches.push(...await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, user_email: email }, null, 20));
  // A membership bound to another GAIN identity is not this caller's, even on a shared email.
  return filterOwnMemberships(matches, identity?.gain_id).some((m: any) => MANAGER_ROLES.has(m.org_role));
}

export default async function(req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Authentication required' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const orgId = String(body.org_id || '').trim().slice(0, 120);
    const action = body.action === 'updated' ? 'updated' : body.action === 'confirmed' ? 'confirmed' : null;
    if (!orgId || !action) return Response.json({ error: 'org_id and a valid action are required' }, { status: 400 });

    const identity = await resolveIdentity(base44, user);
    if (!identity?.gain_id && user.role !== 'admin') return Response.json({ error: 'GAIN identity required' }, { status: 403 });
    if (!(await canManage(base44, user, identity, orgId))) return Response.json({ error: 'You do not manage this organization' }, { status: 403 });

    const org = await base44.asServiceRole.entities.Organization.get(orgId).catch(() => null);
    if (!org) {
      return Response.json({ error: 'Organization is not available for marketplace confirmation' }, { status: 409 });
    }

    // A manager may undo only the automatic staleness archiving. A staff removal or
    // suspension always stands, whatever stale marker the record still carries.
    const staleArchived = !!org.marketplace_archived_for_staleness_at;
    if (org.listing_status === 'removed' || org.listing_status === 'suspended') {
      return Response.json({ error: 'This listing was removed by GAIN Power staff and cannot be restored here' }, { status: 409 });
    }
    if (org.listing_status === 'archived' && !staleArchived) {
      return Response.json({ error: 'This listing was archived by GAIN Power staff and cannot be restored here' }, { status: 409 });
    }
    if ((org.status === 'suspended' || org.status === 'archived') && !staleArchived) {
      return Response.json({ error: 'This organization is suspended and cannot be confirmed' }, { status: 409 });
    }

    const now = new Date().toISOString();
    const patch: Record<string, unknown> = {
      marketplace_last_confirmed_at: now,
      marketplace_freshness_tracking_started_at: now,
      marketplace_freshness_last_reminder_day: 0,
    };
    if (action === 'updated') patch.marketplace_last_updated_at = now;
    if (org.marketplace_archived_for_staleness_at) {
      patch.marketplace_archived_for_staleness_at = null;
      patch.listing_status = 'public';
    }

    await base44.asServiceRole.entities.Organization.update(orgId, patch);
    return Response.json({ success: true, action, confirmed_at: now, restored: !!org.marketplace_archived_for_staleness_at });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Unable to confirm marketplace listing' }, { status: 500 });
  }
}