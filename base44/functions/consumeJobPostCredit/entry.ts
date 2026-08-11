import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { org_id, job_id } = await req.json();
    if (!org_id || !job_id) return Response.json({ error: 'Organization and job are required' }, { status: 400 });

    const memberships = await base44.entities.OrgMembership.filter({ org_id, user_email: user.email });
    const canManage = memberships.some((m) => m.org_role === 'owner' || m.org_role === 'admin') || user.role === 'admin';
    if (!canManage) return Response.json({ error: 'Forbidden' }, { status: 403 });

    const [org, job] = await Promise.all([
      base44.asServiceRole.entities.Organization.get(org_id),
      base44.asServiceRole.entities.Job.get(job_id)
    ]);
    if (!org || !job || job.org_id !== org_id || job.status !== 'published') {
      return Response.json({ error: 'Published job not found for this organization' }, { status: 404 });
    }
    const credits = Number(org.job_post_credits || 0);
    if (credits <= 0) return Response.json({ error: 'No job post credits available' }, { status: 409 });

    await base44.asServiceRole.entities.Organization.update(org_id, { job_post_credits: credits - 1 });
    return Response.json({ success: true, remaining_credits: credits - 1 });
  } catch (error) {
    console.error('consumeJobPostCredit error', error);
    return Response.json({ error: error.message || 'Unable to consume job credit' }, { status: 500 });
  }
});
