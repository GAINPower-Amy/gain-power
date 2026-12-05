import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const cleanText = (value: unknown, max: number) => String(value || '').trim().slice(0, max);
const MANAGER_ROLES = new Set(['primary_admin', 'owner', 'admin']);
const norm = (value: unknown) => String(value || '').trim().toLowerCase();

export default async function(req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e: any) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user?.id) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = cleanText(body.action, 20);
    const orgId = cleanText(body.org_id, 100);
    if (!orgId || !['list', 'decide'].includes(action)) {
      return Response.json({ error: 'org_id and a valid action are required' }, { status: 400 });
    }

    const org = await base44.asServiceRole.entities.Organization.get(orgId).catch((e: any) =>
      e.status === 404 ? null : Promise.reject(e)
    );
    if (!org) return Response.json({ error: 'Organization not found' }, { status: 404 });

    // Who may act for this organization: GAIN admins, and the org's own managers.
    let allowed = user.role === 'admin';
    let gainId: string | null = null;
    if (!allowed) {
      let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id }, null, 2);
      if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id }, null, 2);
      const identity = identities.find((item: any) => item?.gain_id && item?.status !== 'inactive' && item?.status !== 'archived');
      gainId = identity?.gain_id || null;

      if (gainId && org.claimed_by_gain_id === gainId) allowed = true;

      if (!allowed) {
        const byGain = gainId ? await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, gain_id: gainId }) : [];
        const byAuth = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, auth_user_ids: user.id });
        const byEmail = user.email
          ? await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, user_email: norm(user.email) })
          : [];
        const membership = [...byGain, ...byAuth, ...byEmail].find((item: any) => MANAGER_ROLES.has(item?.org_role));
        allowed = !!membership;
      }
    }
    if (!allowed) return Response.json({ error: 'Organization manager access required' }, { status: 403 });

    if (action === 'list') {
      const records = await base44.asServiceRole.entities.Recommendation.filter(
        { org_id: orgId, status: 'pending' },
        '-created_date',
        100
      );
      const recommendations = records.map((record: any) => ({
        id: record.id,
        org_id: record.org_id,
        org_name: org.org_name,
        sentiment: record.sentiment === 'positive' ? 'positive' : 'concern',
        headline: record.headline || null,
        recommendation_text: record.recommendation_text,
        relationship_type: record.relationship_type,
        public_recommender_name: record.public_recommender_name || null,
        public_recommender_org: record.public_recommender_org || null,
        visibility: record.visibility,
        created_date: record.created_date,
      }));
      return Response.json({ recommendations });
    }

    // action === 'decide'
    const recommendationId = cleanText(body.recommendation_id, 100);
    const decision = cleanText(body.decision, 20);
    if (!recommendationId || !['publish', 'decline'].includes(decision)) {
      return Response.json({ error: 'recommendation_id and a valid decision are required' }, { status: 400 });
    }

    const recommendation = await base44.asServiceRole.entities.Recommendation.get(recommendationId).catch((e: any) =>
      e.status === 404 ? null : Promise.reject(e)
    );
    if (!recommendation || recommendation.org_id !== orgId) {
      return Response.json({ error: 'Recommendation not found' }, { status: 404 });
    }
    if (recommendation.sentiment !== 'positive') {
      return Response.json({ error: 'Concerns are reviewed by GAIN Power and cannot be decided by the provider' }, { status: 403 });
    }
    if (recommendation.status !== 'pending') {
      return Response.json({ error: 'This recommendation has already been decided' }, { status: 409 });
    }

    const now = new Date().toISOString();
    await base44.asServiceRole.entities.Recommendation.update(recommendationId, {
      status: decision === 'publish' ? 'published' : 'rejected',
      verification_status: decision === 'publish' ? 'verified' : 'rejected',
      verification_method: 'provider_approved',
      published_at: decision === 'publish' ? now : null,
      org_decision_at: now,
      org_decision_by: orgId,
    });

    return Response.json({ success: true, decision });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Unable to update recommendations' }, { status: 500 });
  }
}