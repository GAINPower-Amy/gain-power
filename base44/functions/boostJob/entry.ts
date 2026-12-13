import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Placement boost: lifts a live job to the top of the job board for a short window.
// Entitlement is the org's `placement_boost` module (Organization.modules). Staff can
// boost any job. The boost can never outlive the listing itself, and boosted_until is
// written only here (Job.boosted_until is admin/server-write only).
//
// PLACEHOLDERS: confirm both numbers with GAIN Power before launch.
const BOOST_DAYS = 7;
const MAX_ACTIVE_BOOSTS_PER_ORG = 3;

const MANAGER_ROLES = ['primary_admin', 'owner', 'admin', 'editor'];

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { job_id } = await req.json().catch(() => ({}));
    if (!job_id) return Response.json({ error: 'job_id is required' }, { status: 400 });

    const svc = base44.asServiceRole;
    const job = await svc.entities.Job.get(job_id).catch(() => null);
    if (!job) return Response.json({ error: 'Job not found' }, { status: 404 });

    const isStaff = user.role === 'admin' || user.role === 'moderator';

    if (!isStaff) {
      if (!job.org_id) return Response.json({ ok: false, reason: 'no_org' });
      let identities = await svc.entities.GAINIdentity.filter({ auth_user_ids: user.id });
      if (!identities.length) identities = await svc.entities.GAINIdentity.filter({ primary_user_id: user.id });
      const gainId = identities[0]?.gain_id;
      let memberships = gainId ? await svc.entities.OrgMembership.filter({ org_id: job.org_id, gain_id: gainId }) : [];
      if (!memberships.length) memberships = await svc.entities.OrgMembership.filter({ org_id: job.org_id, auth_user_ids: user.id });
      if (!memberships.some((m: any) => MANAGER_ROLES.includes(m.org_role))) {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    if (job.status !== 'published') return Response.json({ ok: false, reason: 'not_live' });

    const org = job.org_id ? await svc.entities.Organization.get(job.org_id).catch(() => null) : null;
    const now = Date.now();
    // Orgs with the placement_boost entitlement boost at no charge. Everyone else
    // pays one boost credit from their own balance, charged only once the boost
    // has passed every check below.
    let chargeCredit = false;

    if (!isStaff) {
      const modules: string[] = Array.isArray(org?.modules) ? org.modules : [];
      chargeCredit = !modules.includes('placement_boost');

      const live = await svc.entities.Job.filter({ org_id: org.id, status: 'published' }, null, 500);
      const active = live.filter((j: any) => j.id !== job.id && j.boosted_until && new Date(j.boosted_until).getTime() > now).length;
      if (active >= MAX_ACTIVE_BOOSTS_PER_ORG) {
        return Response.json({ ok: false, reason: 'boost_limit', limit: MAX_ACTIVE_BOOSTS_PER_ORG });
      }
    }

    // Extends from the end of any current boost, but never past the listing's hard stop.
    const current = job.boosted_until ? new Date(job.boosted_until).getTime() : 0;
    let end = Math.max(now, current) + BOOST_DAYS * 86400000;
    const stop = job.expires_at ? new Date(job.expires_at).getTime() : null;
    if (stop && stop > now) end = Math.min(end, stop);
    if (end <= now) return Response.json({ ok: false, reason: 'listing_ending' });
    if (end <= current) {
      return Response.json({ ok: false, reason: 'already_boosted_to_listing_end', boosted_until: job.boosted_until });
    }

    let profile: any = null;
    if (chargeCredit) {
      const profiles = await svc.entities.MemberProfile.filter({ user_email: user.email }, null, 1);
      profile = profiles[0];
      if (!profile || (profile.boost_credits || 0) < 1) {
        return Response.json({ ok: false, reason: 'no_credits' });
      }
    }

    const boostedUntil = new Date(end).toISOString();
    await svc.entities.Job.update(job.id, { boosted_until: boostedUntil });
    if (profile) {
      await svc.entities.MemberProfile.update(profile.id, { boost_credits: (profile.boost_credits || 0) - 1 });
    }
    return Response.json({ ok: true, boosted_until: boostedUntil });
  } catch (error) {
    console.error('boostJob error', (error as Error)?.message);
    return Response.json({ error: 'Unable to boost this job' }, { status: 500 });
  }
}