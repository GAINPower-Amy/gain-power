import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const normalize = (value: unknown) => String(value || '').trim().toLowerCase();
const ADMIN_ROLES = new Set(['primary_admin', 'owner', 'admin']);

async function canManageOrg(base44: any, user: any, orgId: string) {
  if (user?.role === 'admin') return true;
  let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
  if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
  const identity = identities[0];
  const verifiedEmails = identity?.gain_id
    ? await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, status: 'verified' })
    : [];
  const emails = Array.from(new Set([identity?.user_email, user.email, ...verifiedEmails.map((v: any) => v.email)].map(normalize).filter(Boolean)));
  const matches: any[] = [];
  if (identity?.gain_id) matches.push(...await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, gain_id: identity.gain_id }));
  matches.push(...await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, auth_user_ids: user.id }));
  for (const email of emails) matches.push(...await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, user_email: email }));
  return matches.some((m: any) => ADMIN_ROLES.has(m.org_role));
}

export default async function(req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Authentication required' }, { status: 401 });
    const body = await req.json().catch(() => ({}));
    const recommendationId = String(body.recommendation_id || '').trim();
    const action = String(body.action || '').trim();
    if (!recommendationId || !['respond','dispute'].includes(action)) {
      return Response.json({ error: 'recommendation_id and a valid action are required' }, { status: 400 });
    }
    const recommendation = await base44.asServiceRole.entities.Recommendation.get(recommendationId);
    if (!recommendation?.org_id || recommendation.status !== 'published') return Response.json({ error: 'Recommendation not found' }, { status: 404 });
    if (!(await canManageOrg(base44, user, recommendation.org_id))) {
      return Response.json({ error: 'You do not manage this organization' }, { status: 403 });
    }
    if (action === 'respond') {
      const responseText = String(body.response_text || '').trim();
      if (!responseText) return Response.json({ error: 'Response text is required' }, { status: 400 });
      if (responseText.length > 2000) return Response.json({ error: 'Response is too long' }, { status: 400 });
      await base44.asServiceRole.entities.Recommendation.update(recommendationId, {
        response_text: responseText,
        response_date: new Date().toISOString(),
      });
    } else {
      await base44.asServiceRole.entities.Recommendation.update(recommendationId, { dispute_status: 'open' });
    }
    return Response.json({ success: true });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Unable to update recommendation' }, { status: 500 });
  }
}
