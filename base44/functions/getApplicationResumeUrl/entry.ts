import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

async function canManageOrg(base44: any, user: any, orgId: string) {
  if (user.role === 'admin') return true;
  let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
  if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
  const identity = identities[0];
  if (!identity?.gain_id) return false;
  let memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, gain_id: identity.gain_id });
  if (!memberships.length) memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, auth_user_ids: user.id });
  if (!memberships.length) {
    const emails = await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, status: 'verified' });
    for (const item of emails) {
      const legacy = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, user_email: item.email });
      if (legacy.length) { memberships = legacy; break; }
    }
  }
  return memberships.some((m: any) => ['primary_admin', 'owner', 'admin'].includes(m.org_role));
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { application_id } = await req.json();
    if (!application_id || typeof application_id !== 'string') {
      return Response.json({ error: 'application_id is required' }, { status: 400 });
    }

    const application = await base44.asServiceRole.entities.JobApplication.get(application_id).catch(() => null);
    if (!application) return Response.json({ error: 'Application not found' }, { status: 404 });

    const isCandidate = application.candidate_email?.toLowerCase() === user.email?.toLowerCase();
    const authorized = isCandidate || await canManageOrg(base44, user, application.org_id);
    if (!authorized) return Response.json({ error: 'Forbidden' }, { status: 403 });

    if (!application.resume_url || !application.resume_url.startsWith('private/')) {
      return Response.json({ error: 'No secure resume is available for this application' }, { status: 404 });
    }

    const { signed_url } = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({
      file_uri: application.resume_url,
      expires_in: 300,
    });
    return Response.json({ signed_url, expires_in: 300 });
  } catch (error) {
    console.error('getApplicationResumeUrl error:', error);
    return Response.json({ error: 'Unable to open resume' }, { status: 500 });
  }
});
