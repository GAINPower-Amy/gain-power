import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { listAllRecords } from '../../shared/listAll.ts';

const normalizeName = (value: unknown) =>
  String(value || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const action = String(body.action || '').trim();
    const employerName = String(body.employer_name || '').trim();
    if (!employerName) return Response.json({ error: 'employer_name is required' }, { status: 400 });

    const normalized = normalizeName(employerName);
    const reviewedAt = new Date().toISOString();
    const reviewedBy = user.email || user.id;

    const existingAccountRows = await base44.asServiceRole.entities.CareerCenterEmployerAccount.filter({
      account_name_normalized: normalized
    }, '-created_date', 20);
    const account = existingAccountRows[0] || null;

    const upsertAccount = async (data: Record<string, unknown>) => {
      const safe = {
        account_name: employerName,
        account_name_normalized: normalized,
        reviewed_at: reviewedAt,
        reviewed_by: reviewedBy,
        ...data
      };
      if (account) {
        await base44.asServiceRole.entities.CareerCenterEmployerAccount.update(account.id, safe);
        return { ...account, ...safe };
      }
      return await base44.asServiceRole.entities.CareerCenterEmployerAccount.create(safe);
    };

    if (action === 'mark_recruiter' || action === 'mark_confidential') {
      const accountType = action === 'mark_recruiter' ? 'recruiter' : 'confidential';
      const row = await upsertAccount({
        account_type: accountType,
        default_org_id: '',
        notes: String(body.notes || '').trim()
      });
      // Undo automatic name-based links for this account's jobs: a recruiter or
      // confidential poster is not the employer. Links an admin made are kept.
      const autoLinked = await base44.asServiceRole.entities.Job.filter(
        { source: 'career_center', org_name: employerName, org_match_method: { $in: ['exact_auto', 'created_from_employer'] } },
        '-created_date',
        1000
      );
      let unlinked = 0;
      for (const job of autoLinked) {
        await base44.asServiceRole.entities.Job.update(job.id, {
          org_id: null,
          org_logo: null,
          organization_type: null,
          org_match_method: null
        });
        unlinked++;
      }
      return Response.json({ success: true, account: row, linked: 0, unlinked });
    }

    const findOrCreateOrg = async () => {
      if (body.org_id) {
        const org = await base44.asServiceRole.entities.Organization.get(String(body.org_id)).catch(() => null);
        if (!org) throw new Error('Organization not found');
        return { org, created: false };
      }

      const displayName = String(body.org_name || employerName).trim();
      const allOrgs = await listAllRecords(base44.asServiceRole.entities.Organization);
      const exact = allOrgs.filter((o: any) => normalizeName(o.org_name) === normalizeName(displayName));
      if (exact.length > 1) throw new Error('Multiple canonical Organizations share this normalized name; review manually.');
      if (exact.length === 1) return { org: exact[0], created: false };

      const org = await base44.asServiceRole.entities.Organization.create({
        org_name: displayName,
        org_type: 'other',
        status: 'draft',
        listing_status: 'unlisted',
        claim_status: 'unclaimed',
        organization_status: 'unknown',
        verification_status: 'unverified'
      });
      return { org, created: true };
    };

    if (!['link_existing', 'create_employer', 'resolve_recruiter_jobs'].includes(action)) {
      return Response.json({ error: 'Unsupported action' }, { status: 400 });
    }

    const { org, created } = await findOrCreateOrg();

    // Direct-employer decisions are remembered at the account level.
    // Recruiter jobs are resolved job-by-job and do not assign a default employer to the recruiter account.
    if (action !== 'resolve_recruiter_jobs') {
      await upsertAccount({
        account_type: 'direct_employer',
        default_org_id: org.id,
        notes: String(body.notes || '').trim()
      });
    }

    let jobs: any[] = [];
    if (action === 'resolve_recruiter_jobs') {
      const jobIds = Array.isArray(body.job_ids)
        ? Array.from(new Set(body.job_ids.map((v: unknown) => String(v || '').trim()).filter(Boolean))).slice(0, 200)
        : [];
      if (!jobIds.length) return Response.json({ error: 'job_ids are required for recruiter resolution' }, { status: 400 });

      for (const id of jobIds) {
        const job = await base44.asServiceRole.entities.Job.get(id).catch(() => null);
        if (!job) continue;
        if (job.source !== 'career_center' || normalizeName(job.org_name) !== normalized) continue;
        jobs.push(job);
      }

      if (!account || account.account_type !== 'recruiter') {
        await upsertAccount({
          account_type: 'recruiter',
          default_org_id: '',
          notes: String(body.notes || '').trim()
        });
      }
    } else {
      jobs = await base44.asServiceRole.entities.Job.filter(
        { source: 'career_center', org_name: employerName },
        '-created_date',
        1000
      );
    }

    let linked = 0;
    let skippedAlreadyLinked = 0;
    const method = created ? 'created_from_employer' : 'admin_reviewed';

    for (const job of jobs) {
      if (job.org_id) {
        skippedAlreadyLinked++;
        continue;
      }
      await base44.asServiceRole.entities.Job.update(job.id, {
        org_id: org.id,
        org_match_method: method,
        org_match_reviewed_at: reviewedAt,
        org_match_reviewed_by: reviewedBy
      });
      linked++;
    }

    return Response.json({
      success: true,
      linked,
      skipped_already_linked: skippedAlreadyLinked,
      organization: {
        id: org.id,
        org_name: org.org_name,
        status: org.status,
        listing_status: org.listing_status
      },
      created_organization: created,
      method
    });
  } catch (error) {
    console.error('reviewJobOrganizationMatch failed:', error);
    return Response.json({ error: (error as Error).message || 'Unexpected error' }, { status: 500 });
  }
});
