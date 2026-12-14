import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { waitUntil } from 'base44:runtime';
import { evaluateFairUse } from '../../shared/fairUse.ts';

const EDIT_ROLES = new Set(['primary_admin', 'owner', 'admin', 'editor']);

// Allows a job's owner to unpublish/expire their own job, and republish ONLY if
// the org has the job_posting module, a legacy job_post_credits balance, or the
// job already carries a publish-credit marker. Only platform admins can set any
// status directly: the moderator role is a content-review seat and holds no job or
// billing powers. Authorization is the job creator OR an OrgMembership manager
// of the job's org — contact_email matching alone is no longer sufficient.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { job_id, status, renew } = await req.json().catch(() => ({}));
    if (!job_id || !status) {
      return Response.json({ error: 'job_id and status are required' }, { status: 400 });
    }
    if (!['draft', 'published', 'expired'].includes(status)) {
      return Response.json({ error: 'Invalid status' }, { status: 400 });
    }

    const job = await base44.asServiceRole.entities.Job.get(job_id).catch(() => null);
    if (!job) return Response.json({ error: 'Job not found' }, { status: 404 });

    const isAdmin = user.role === 'admin';
    const isCreator = job.created_by_id === user.id;

    // Authorization: job creator OR an OrgMembership manager of the job's org.
    let isOrgManager = false;
    if (job.org_id && !isCreator) {
      const memberships = await base44.asServiceRole.entities.OrgMembership.filter(
        { org_id: job.org_id, auth_user_ids: user.id }, null, 5
      ).catch(() => []);
      isOrgManager = memberships.some((m) => EDIT_ROLES.has(m.org_role));
    }
    if (!isAdmin && !isCreator && !isOrgManager) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const org = job.org_id ? await base44.asServiceRole.entities.Organization.get(job.org_id).catch(() => null) : null;
    const hasJobPostingModule = Array.isArray(org?.modules) && org.modules.includes('job_posting');

    // Publish entitlement (non-admins): job_posting module, or legacy credits.
    // Career Center sync and ATS-pushed jobs keep their existing exemptions.
    const isCareersSync = job.source === 'career_center';
    const isAtsJob = !!job.module_gated_at && String(job.external_id || '').startsWith('ats:');
    if (!isAdmin && status === 'published' && !isCareersSync && !isAtsJob) {
      const hasLegacyCredits = org ? Number(org.job_post_credits || 0) > 0 : false;
      const hasCreditMarker = !!job.publish_credit_consumed_at;
      if (!hasJobPostingModule && !hasLegacyCredits && !hasCreditMarker) {
        return Response.json({ error: 'Publishing requires the job_posting membership module or a paid job post credit.' }, { status: 403 });
      }
    }

    const updates = { status };
    if (status === 'published' && !job.published_at) {
      updates.published_at = new Date().toISOString();
    }
    // Hard stop: every listing lives 30 days, including featured ones. Only a
    // publish of a not-currently-live job, or an explicit renew, restarts the
    // clock. Re-saving or editing a live job never extends it; expires_at is
    // server-controlled.
    if (status === 'published' && (renew === true || job.status !== 'published' || !job.expires_at)) {
      updates.expires_at = new Date(Date.now() + 30 * 86400000).toISOString();
    }

    await base44.asServiceRole.entities.Job.update(job_id, updates);

    // Fair-use review flag (never blocks). Set on a publish or renew for orgs on
    // a tier with a finite fair_use_posts.
    waitUntil((async () => {
      if (status !== 'published' || !org?.id) return;
      if (renew !== true && job.status === 'published') return; // re-save of a live job doesn't recount
      try {
        const fair = await evaluateFairUse(base44, { id: org.id, membership_plan: org.membership_plan });
        if (!fair?.exceeded) return;
        const reason = fair.reason || '';
        const now = new Date().toISOString();
        const cur = await base44.asServiceRole.entities.Organization.get(org.id).catch(() => null);
        if (cur && (cur.fair_use_flag_reason !== reason || !cur.fair_use_flagged_at)) {
          await base44.asServiceRole.entities.Organization.update(org.id, {
            fair_use_flagged_at: now,
            fair_use_flag_reason: reason,
          });
        }
      } catch (e) { /* non-fatal: fair-use flag is review-only */ }
    })());

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error?.message || 'Unable to update job status' }, { status: 500 });
  }
}