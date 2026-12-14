import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { resolveOrgRole, canAdminOrg } from '../../shared/orgAccess.ts';

// Employer-side application access. Candidates keep their own read through the entity;
// managers reach their organization's applications only through this authorized path,
// and may change status, notes and rating only.
const STATUSES = new Set(['new', 'reviewing', 'interviewing', 'offered', 'rejected', 'hired']);

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const orgId = String(body.org_id || '').trim();
    const action = body.action === 'list' || body.action === 'update' ? body.action : null;
    if (!orgId || !action) return Response.json({ error: 'org_id and a valid action are required' }, { status: 400 });

    const role = await resolveOrgRole(base44, user, orgId);
    if (!canAdminOrg(role)) {
      return Response.json({ error: 'You do not manage this organization' }, { status: 403 });
    }

    if (action === 'list') {
      const applications = await base44.asServiceRole.entities.JobApplication.filter(
        { org_id: orgId }, '-created_date', 200
      );
      return Response.json({ success: true, applications });
    }

    const applicationId = String(body.application_id || '').trim();
    if (!applicationId) return Response.json({ error: 'application_id is required' }, { status: 400 });

    const patch = {};
    if (body.status !== undefined) {
      if (!STATUSES.has(body.status)) return Response.json({ error: 'Unknown application status' }, { status: 400 });
      patch.status = body.status;
      patch.last_status_update = new Date().toISOString();
    }
    if (body.notes !== undefined) patch.notes = String(body.notes ?? '').slice(0, 4000);
    if (body.rating !== undefined) {
      const rating = Number(body.rating);
      if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
        return Response.json({ error: 'Rating must be between 0 and 5' }, { status: 400 });
      }
      patch.rating = rating;
    }
    if (!Object.keys(patch).length) return Response.json({ error: 'Nothing to update' }, { status: 400 });

    const application = await base44.asServiceRole.entities.JobApplication
      .get(applicationId)
      .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!application || application.org_id !== orgId) {
      return Response.json({ error: 'Application not found for this organization' }, { status: 404 });
    }

    await base44.asServiceRole.entities.JobApplication.update(applicationId, patch);
    return Response.json({ success: true, updated: Object.keys(patch) });
  } catch (error) {
    console.error('manageOrgApplications error:', error?.message);
    return Response.json({ error: 'Unable to reach applications right now' }, { status: 500 });
  }
}