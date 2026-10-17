import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
// Entity automation on Job create/update.
// Re-reads the canonical Job and uses an internal idempotency marker so forged or
// replayed automation payloads cannot consume the same organization's credits repeatedly.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const payload = await req.json().catch(() => ({}));
    const jobId = payload?.event?.entity_id || payload?.data?.id;
    if (!jobId) return Response.json({ skipped: true, reason: 'missing_job_id' });

    const job = await base44.asServiceRole.entities.Job.get(jobId).catch(() => null);
    if (!job || !job.org_id) return Response.json({ skipped: true, reason: 'job_not_found_or_no_org' });

    // Careers Page Sync jobs are a membership benefit, not credit-gated. A later update
    // to one must never consume a credit or revert it to draft.
    if (job.source === 'career_center') {
      return Response.json({ skipped: true, reason: 'careers_page_sync' });
    }

    // Jobs approved by the org's job_posting module entitlement (set only server-side by
    // gainPartnerJobs, which also clears it when the job is closed) are not credit-gated.
    if (job.module_gated_at && String(job.external_id || '').startsWith('ats:')) {
      return Response.json({ skipped: true, reason: 'module_gated' });
    }

    // If the canonical record is no longer published, clear the cycle marker so a
    // future legitimate transition back to published can consume a new credit.
    if (job.status !== 'published') {
      if (job.publish_credit_consumed_at) {
        await base44.asServiceRole.entities.Job.update(job.id, { publish_credit_consumed_at: null });
      }
      return Response.json({ skipped: true, reason: 'not_published' });
    }

    // Idempotency: a published cycle may consume at most one credit.
    if (job.publish_credit_consumed_at) {
      return Response.json({ skipped: true, reason: 'credit_already_consumed' });
    }

    const org = await base44.asServiceRole.entities.Organization.get(job.org_id).catch(() => null);
    if (!org) return Response.json({ skipped: true, reason: 'org_not_found' });

    // Module-gated orgs publish without consuming credits.
    const hasJobPostingModule = Array.isArray(org.modules) && org.modules.includes('job_posting');
    if (hasJobPostingModule) {
      return Response.json({ success: true, module_gated: true });
    }

    const credits = Number(org.job_post_credits || 0);
    if (credits <= 0) {
      await base44.asServiceRole.entities.Job.update(job.id, { status: 'draft' });
      return Response.json({ success: true, reverted: true, reason: 'no_credits' });
    }

    // Re-read immediately before mutation to reduce stale-credit windows.
    const latestOrg = await base44.asServiceRole.entities.Organization.get(job.org_id);
    const latestCredits = Number(latestOrg.job_post_credits || 0);
    if (latestCredits <= 0) {
      await base44.asServiceRole.entities.Job.update(job.id, { status: 'draft' });
      return Response.json({ success: true, reverted: true, reason: 'no_credits' });
    }

    const now = new Date().toISOString();
    await base44.asServiceRole.entities.Organization.update(job.org_id, {
      job_post_credits: latestCredits - 1,
    });
    await base44.asServiceRole.entities.Job.update(job.id, {
      publish_credit_consumed_at: now,
    });

    return Response.json({ success: true, consumed: true, remaining: latestCredits - 1 });
  } catch (error) {
    console.error('enforceJobPublishCredit error', error);
    return Response.json({ error: error?.message || 'Unable to enforce job publish credit' }, { status: 500 });
  }
});