import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
import { deriveJobType } from '../../shared/jobType.ts';

// Assigns Job.job_type (single value, decides which GAIN Power boards list the job).
//
// Two modes, both admin/automation-only:
//   1. Entity automation on Job create: payload carries the new job's id.
//   2. Sweep: body { sweep: true } processes every job that has no job_type_status yet,
//      or is still needs_review (so it picks up orgs that were classified since).
//      This is the safety net for jobs created via bulkCreate (Career Center + careers-page
//      syncs), and the one-time backfill.
//
// Rules:
//   - The type is INFERRED from the employer org's sector + org_type (shared/jobType.ts).
//     Ambiguous or unknown => job_type_status 'needs_review' and job_type left empty. Never guessed.
//   - Never overwrites a job whose status is verified, self_reported or inferred.
//   - Writes only job_type and job_type_status. It never touches status, source, credits or
//     any other field, so it cannot trigger publish, alert or credit workflows.

const SWEEP_PAGE = 200;
const SWEEP_MAX_JOBS = 5000;

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });

    const payload = await req.json().catch(() => ({}));
    const svc = base44.asServiceRole;

    const orgCache = new Map<string, any>();
    const getOrg = async (orgId: string | null | undefined) => {
      if (!orgId) return null;
      if (!orgCache.has(orgId)) {
        orgCache.set(orgId, await svc.entities.Organization.get(orgId).catch(() => null));
      }
      return orgCache.get(orgId);
    };

    const tally: Record<string, number> = {};
    let examined = 0;
    let updated = 0;
    let skipped = 0;

    const processJob = async (job: any) => {
      examined++;
      const current = job.job_type_status;
      // Only unclassified jobs, or ones still waiting for review, are (re)evaluated.
      if (current && current !== 'needs_review') { skipped++; return; }

      const org = await getOrg(job.org_id);
      const result = deriveJobType(org);

      // Already needs_review and still undeterminable: nothing to write.
      if (current === 'needs_review' && result.job_type_status === 'needs_review') { skipped++; return; }

      const update: Record<string, unknown> = { job_type_status: result.job_type_status };
      if (result.job_type) update.job_type = result.job_type;
      await svc.entities.Job.update(job.id, update);

      updated++;
      const key = result.job_type || 'needs_review';
      tally[key] = (tally[key] || 0) + 1;
    };

    if (payload?.sweep === true) {
      let skip = 0;
      while (skip < SWEEP_MAX_JOBS) {
        const page = await svc.entities.Job.filter({}, 'created_date', SWEEP_PAGE, skip);
        if (!page || page.length === 0) break;
        for (const job of page) await processJob(job);
        if (page.length < SWEEP_PAGE) break;
        skip += SWEEP_PAGE;
      }
      return Response.json({ success: true, mode: 'sweep', examined, updated, skipped, tally });
    }

    const jobId = payload?.event?.entity_id || payload?.data?.id;
    if (!jobId) return Response.json({ skipped: true, reason: 'missing_job_id' });
    const job = await svc.entities.Job.get(jobId).catch(() => null);
    if (!job) return Response.json({ skipped: true, reason: 'job_not_found' });
    await processJob(job);
    return Response.json({ success: true, mode: 'single', examined, updated, skipped, tally });
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
});
