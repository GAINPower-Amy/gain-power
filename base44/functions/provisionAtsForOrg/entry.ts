import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { provisionAtsCompany } from "../../shared/atsProvision.ts";

// Admin-only manual backfill: provisions (or cancels) the GAIN Talent ATS
// company for a single organization. status is 'active' if the org's modules
// include 'ats', otherwise 'cancelled'. For orgs set up by hand.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const { org_id } = await req.json().catch(() => ({}));
    if (!org_id) return Response.json({ error: 'org_id is required' }, { status: 400 });

    const org = await base44.asServiceRole.entities.Organization.get(org_id).catch(() => null);
    if (!org) return Response.json({ error: 'Organization not found' }, { status: 404 });

    const hasAts = Array.isArray(org.modules) && org.modules.includes('ats');
    const result = await provisionAtsCompany(base44, org, { status: hasAts ? 'active' : 'cancelled' });

    console.log(`Manual ATS provision for org ${org_id} (modules include ats: ${hasAts}):`, JSON.stringify(result));
    return Response.json({ org_id, has_ats: hasAts, status: hasAts ? 'active' : 'cancelled', result });
  } catch (error) {
    console.error('provisionAtsForOrg error', error?.message || error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}