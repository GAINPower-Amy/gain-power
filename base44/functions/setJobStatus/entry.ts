import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Allows a job's owner to unpublish/expire their own job, and republish
// ONLY if the job was previously paid (a completed JobOrder exists or
// publish_credit_consumed_at is set, or the org has job_post_credits).
// Admins and moderators can set any status directly.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { job_id, status } = await req.json().catch(() => ({}));
    if (!job_id || !status) {
      return Response.json({ error: 'job_id and status are required' }, { status: 400 });
    }
    if (!['draft', 'published', 'expired'].includes(status)) {
      return Response.json({ error: 'Invalid status' }, { status: 400 });
    }

    const job = await base44.asServiceRole.entities.Job.get(job_id).catch(() => null);
    if (!job) return Response.json({ error: 'Job not found' }, { status: 404 });

    const isAdmin = user.role === 'admin' || user.role === 'moderator';
    const isOwner = job.created_by_id === user.id || job.contact_email === user.email;

    if (!isAdmin && !isOwner) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Non-admins can only publish if the job was previously paid
    if (!isAdmin && status === 'published') {
      const hasCreditMarker = !!job.publish_credit_consumed_at;
      let hasJobOrder = false;
      let hasOrgCredits = false;
      if (job.org_id) {
        const orders = await base44.asServiceRole.entities.JobOrder.filter(
          { org_id: job.org_id, status: 'completed' }, null, 1
        );
        hasJobOrder = orders.length > 0;
        const org = await base44.asServiceRole.entities.Organization.get(job.org_id).catch(() => null);
        hasOrgCredits = Number(org?.job_post_credits || 0) > 0;
      }
      if (!hasCreditMarker && !hasJobOrder && !hasOrgCredits) {
        return Response.json({ error: 'Publishing requires a paid job post credit or membership.' }, { status: 403 });
      }
    }

    const updates = { status };
    if (status === 'published' && !job.published_at) {
      updates.published_at = new Date().toISOString();
    }

    await base44.asServiceRole.entities.Job.update(job_id, updates);
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error?.message || 'Unable to update job status' }, { status: 500 });
  }
}