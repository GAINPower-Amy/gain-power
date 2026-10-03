import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Requests manual distribution (Substack, socials, wider syndication) for a live job.
// The work itself is done by staff from the AdminJobDistribution queue; this only
// creates the request. Entitlement is the org's `distribution_boost` module; staff can
// request for any job. One open or completed request per job: repeats return the existing one.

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
    if (!isStaff) {
      const modules: string[] = Array.isArray(org?.modules) ? org.modules : [];
      if (!modules.includes('distribution_boost')) return Response.json({ ok: false, reason: 'not_entitled' });
    }

    const existing = await svc.entities.JobDistribution.filter({ job_id: job.id }, null, 5);
    const open = existing.find((d: any) => d.status === 'requested' || d.status === 'posted');
    if (open) return Response.json({ ok: true, already_requested: true, status: open.status });

    await svc.entities.JobDistribution.create({
      job_id: job.id,
      job_title: String(job.title || '').slice(0, 200),
      org_id: job.org_id || undefined,
      org_name: String(job.org_name || org?.org_name || '').slice(0, 200),
      status: 'requested',
      origin: isStaff ? 'staff' : 'module',
      requested_by_email: user.email,
      requested_at: new Date().toISOString(),
    });
    return Response.json({ ok: true, status: 'requested' });
  } catch (error) {
    console.error('requestJobDistribution error', (error as Error)?.message);
    return Response.json({ error: 'Unable to request distribution' }, { status: 500 });
  }
}
