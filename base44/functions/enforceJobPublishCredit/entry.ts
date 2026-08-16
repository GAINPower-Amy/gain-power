import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

// Entity automation on Job create/update.
// Enforces that every published job is backed by a paid credit
// (credits only originate from a paid membership grant or a paid à la carte purchase).
// Fires only when status === 'published'. Consumes exactly one credit on the
// transition INTO published; reverts to draft if the org has no credits.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { event, data, old_data } = await req.json();

    if (!data || data.status !== 'published') {
      return Response.json({ skipped: true, reason: 'not_published' });
    }

    // Only act on the transition into 'published'
    let isTransitionToPublished = false;
    if (event?.type === 'create') {
      isTransitionToPublished = true;
    } else if (event?.type === 'update') {
      isTransitionToPublished = old_data?.status !== 'published';
    }
    if (!isTransitionToPublished) {
      return Response.json({ skipped: true, reason: 'already_published' });
    }

    // If payload was too large, fetch the job
    let job = data;
    if ((!job || !job.org_id) && event?.entity_id) {
      job = await base44.asServiceRole.entities.Job.get(event.entity_id);
    }
    if (!job || !job.org_id) {
      return Response.json({ skipped: true, reason: 'no_org' });
    }

    let org = null;
    try {
      org = await base44.asServiceRole.entities.Organization.get(job.org_id);
    } catch (e) {
      // Org not found — can't determine credits; leave as-is (data integrity issue)
      return Response.json({ skipped: true, reason: 'org_not_found' });
    }
    const credits = Number(org?.job_post_credits || 0);

    if (credits > 0) {
      // Paid credit available — consume it
      await base44.asServiceRole.entities.Organization.update(job.org_id, {
        job_post_credits: credits - 1,
      });
      return Response.json({ success: true, consumed: true, remaining: credits - 1 });
    }

    // No paid credit — this is a free post. Revert to draft.
    await base44.asServiceRole.entities.Job.update(job.id, { status: 'draft' });
    return Response.json({ success: true, reverted: true, reason: 'no_credits' });
  } catch (error) {
    console.error('enforceJobPublishCredit error', error);
    return Response.json({ error: error?.message || 'Unable to enforce job publish credit' }, { status: 500 });
  }
});