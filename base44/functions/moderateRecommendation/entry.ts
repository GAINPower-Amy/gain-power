import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const cleanText = (value: unknown, max: number) => String(value || '').trim().slice(0, max);

export default async function(req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id || !['admin', 'moderator'].includes(String(user.role || ''))) {
      return Response.json({ error: 'Admin or moderator access required' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const recommendationId = cleanText(body.recommendation_id, 100);
    const action = cleanText(body.action, 20);
    const verificationNotes = cleanText(body.verification_notes, 2000);
    if (!recommendationId || !['publish', 'reject'].includes(action)) {
      return Response.json({ error: 'recommendation_id and a valid action are required' }, { status: 400 });
    }

    const recommendation = await base44.asServiceRole.entities.Recommendation.get(recommendationId);
    if (!recommendation || recommendation.status !== 'pending' || !recommendation.org_id) {
      return Response.json({ error: 'Pending recommendation not found' }, { status: 404 });
    }

    const org = await base44.asServiceRole.entities.Organization.get(recommendation.org_id);
    if (!org || org.status === 'archived' || org.listing_status === 'archived' || org.listing_status === 'removed') {
      return Response.json({ error: 'Provider is no longer eligible for publication' }, { status: 409 });
    }

    const verifications = await base44.asServiceRole.entities.RecommendationVerification.filter({ recommendation_id: recommendationId }, null, 2);
    const verification = verifications[0];
    if (!verification?.recommender_gain_id || verification.direct_experience_attested !== true) {
      return Response.json({ error: 'Direct professional experience has not been adequately attested' }, { status: 409 });
    }

    if (action === 'publish') {
      await base44.asServiceRole.entities.Recommendation.update(recommendationId, {
        status: 'published',
        verification_status: 'verified',
        verification_method: 'admin_verified',
        published_at: new Date().toISOString(),
      });
      await base44.asServiceRole.entities.RecommendationVerification.update(verification.id, {
        verification_status: 'verified',
        verification_notes: verificationNotes || null,
      });
    } else {
      await base44.asServiceRole.entities.Recommendation.update(recommendationId, {
        status: 'rejected',
        verification_status: 'rejected',
      });
      await base44.asServiceRole.entities.RecommendationVerification.update(verification.id, {
        verification_status: 'rejected',
        verification_notes: verificationNotes || null,
      });
    }

    return Response.json({ success: true, action });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Unable to moderate recommendation' }, { status: 500 });
  }
}
