import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { normalizeOrgName, buildOrgNameIndex, findOrCreateOrgByEmployerName } from '../../shared/jobOrgMatching.ts';
import { listAllRecords } from '../../shared/listAll.ts';

// Backfills org_id on every job whose employer name isn't yet linked to a
// canonical Organization. For each unique employer name: link to an existing
// org that shares the exact normalized name, or create an unverified stub org
// so the employer name links to a real org profile page. Ambiguous (2+)
// matches are skipped for admin review. Safe to run repeatedly.

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const sourceFilter = String(body.source || '').trim(); // optional: 'career_center' | 'internal'

    // Every job whose employer isn't linked yet (field missing, null, or empty).
    const query: any = {
      $or: [
        { org_id: { $exists: false } },
        { org_id: null },
        { org_id: '' }
      ]
    };
    if (sourceFilter) query.source = sourceFilter;

    const unmatched = await base44.asServiceRole.entities.Job.filter(query, '-created_date', 2000);

    if (!unmatched.length) {
      return Response.json({ success: true, scanned: 0, message: 'No unmatched jobs found.' });
    }

    // Group jobs by normalized employer name.
    const groups = new Map<string, { employerName: string; jobs: any[] }>();
    let skippedNoName = 0;
    for (const job of unmatched) {
      const employerName = String(job.org_name || '').trim();
      if (!employerName) { skippedNoName++; continue; }
      const key = normalizeOrgName(employerName);
      if (!groups.has(key)) groups.set(key, { employerName, jobs: [] });
      groups.get(key)!.jobs.push(job);
    }

    const organizations = await listAllRecords(base44.asServiceRole.entities.Organization);
    const orgsByNormalizedName = buildOrgNameIndex(organizations);

    const reviewedAt = new Date().toISOString();
    const reviewedBy = user.email || user.id;

    let orgsCreated = 0;
    let skippedAmbiguous = 0;
    const updates: any[] = [];

    for (const [, group] of groups) {
      // A company is only created when the posting carries its own domain.
      const employerUrl = group.jobs.map((j) => j.external_url).find(Boolean);
      const { org, created } = await findOrCreateOrgByEmployerName(base44, group.employerName, orgsByNormalizedName, employerUrl);
      if (!org) { skippedAmbiguous += group.jobs.length; continue; }
      if (created) orgsCreated++;
      const method = created ? 'created_from_employer' : 'exact_auto';
      for (const job of group.jobs) {
        updates.push({
          id: job.id,
          org_id: org.id,
          org_match_method: method,
          org_match_reviewed_at: reviewedAt,
          org_match_reviewed_by: reviewedBy
        });
      }
    }

    // Bulk-update in batches of 500.
    let linkedCount = 0;
    for (let i = 0; i < updates.length; i += 500) {
      const batch = updates.slice(i, i + 500);
      await base44.asServiceRole.entities.Job.bulkUpdate(batch);
      linkedCount += batch.length;
    }

    return Response.json({
      success: true,
      scanned: unmatched.length,
      unique_employers: groups.size,
      orgs_created: orgsCreated,
      jobs_linked: linkedCount,
      skipped_ambiguous: skippedAmbiguous,
      skipped_no_name: skippedNoName
    });
  } catch (error) {
    console.error('autoMatchJobOrganizations failed:', error);
    return Response.json({ error: (error as Error).message || 'Unexpected error' }, { status: 500 });
  }
});