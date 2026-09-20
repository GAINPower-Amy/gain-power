import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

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
    const employerNames = Array.from(
      new Set(
        (Array.isArray(body.employer_names) ? body.employer_names : [body.employer_name])
          .map((v: unknown) => String(v || '').trim())
          .filter(Boolean)
      )
    ).slice(0, 25);

    if (!employerNames.length) {
      return Response.json({ error: 'At least one employer name is required' }, { status: 400 });
    }

    let org: any = null;
    let method: 'admin_reviewed' | 'created_from_employer' = 'admin_reviewed';

    if (body.create_draft === true) {
      const displayName = String(body.org_name || employerNames[0]).trim();
      if (!displayName) return Response.json({ error: 'Organization name is required' }, { status: 400 });

      const allOrgs = await base44.asServiceRole.entities.Organization.list('-created_date', 1000);
      const normalized = normalizeName(displayName);
      const existing = allOrgs.find((o: any) => normalizeName(o.org_name) === normalized);
      if (existing) {
        return Response.json(
          { error: 'A canonical Organization with this normalized name already exists', existing_org_id: existing.id, existing_org_name: existing.org_name },
          { status: 409 }
        );
      }

      org = await base44.asServiceRole.entities.Organization.create({
        org_name: displayName,
        org_type: 'other',
        status: 'draft',
        listing_status: 'unlisted',
        claim_status: 'unclaimed',
        organization_status: 'unknown',
        verification_status: 'unverified'
      });
      method = 'created_from_employer';
    } else {
      const orgId = String(body.org_id || '').trim();
      if (!orgId) return Response.json({ error: 'org_id is required' }, { status: 400 });
      org = await base44.asServiceRole.entities.Organization.get(orgId).catch(() => null);
      if (!org) return Response.json({ error: 'Organization not found' }, { status: 404 });
    }

    const reviewedAt = new Date().toISOString();
    let linked = 0;
    const skippedAlreadyLinked: Array<{ id: string; org_id: string }> = [];

    for (const employerName of employerNames) {
      const jobs = await base44.asServiceRole.entities.Job.filter(
        { source: 'career_center', org_name: employerName },
        '-created_date',
        1000
      );

      for (const job of jobs) {
        if (job.org_id) {
          skippedAlreadyLinked.push({ id: job.id, org_id: job.org_id });
          continue;
        }

        await base44.asServiceRole.entities.Job.update(job.id, {
          org_id: org.id,
          org_match_method: method,
          org_match_reviewed_at: reviewedAt,
          org_match_reviewed_by: user.email || user.id
        });
        linked++;
      }
    }

    return Response.json({
      success: true,
      linked,
      skipped_already_linked: skippedAlreadyLinked.length,
      organization: {
        id: org.id,
        org_name: org.org_name,
        status: org.status,
        listing_status: org.listing_status
      },
      method
    });
  } catch (error) {
    console.error('reviewJobOrganizationMatch failed:', error);
    return Response.json({ error: (error as Error).message || 'Unexpected error' }, { status: 500 });
  }
});
