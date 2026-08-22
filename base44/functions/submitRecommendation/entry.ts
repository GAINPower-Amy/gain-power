import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const RELATIONSHIPS = new Set(['paid_client','organization_hired','collaborator','partner','subcontractor','colleague','used_product','other']);
const VISIBILITIES = new Set(['public','members_only','verified_anonymous']);
const CLIENT_TYPES = new Set(['federal_candidate','statewide_candidate','state_legislative_candidate','local_candidate','ballot_measure','party_committee','pac_super_pac','independent_expenditure','nonprofit_501c3','nonprofit_501c4','labor_union','advocacy_organization','foundation_funder','government_office','coalition','membership_organization','other']);
const ENGAGEMENT_SIZES = new Set(['under_10k','10k_50k','50k_250k','250k_1m','1m_plus','prefer_not_to_say']);
const cleanText = (value: unknown, max: number) => String(value || '').trim().slice(0, max);
const cleanStrings = (value: unknown, maxItems = 30, maxLen = 100) => Array.isArray(value) ? value.slice(0, maxItems).map((v) => cleanText(v, maxLen)).filter(Boolean) : [];

export default async function(req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id || !user?.email) return Response.json({ error: 'Authentication required' }, { status: 401 });
    const body = await req.json().catch(() => ({}));

    const orgId = cleanText(body.org_id, 100);
    const relationshipType = cleanText(body.relationship_type, 50);
    const visibility = cleanText(body.visibility || 'public', 50);
    const recommendationText = cleanText(body.recommendation_text, 4000);
    if (!orgId || !recommendationText || !RELATIONSHIPS.has(relationshipType) || !VISIBILITIES.has(visibility)) {
      return Response.json({ error: 'Missing or invalid recommendation fields' }, { status: 400 });
    }

    const org = await base44.asServiceRole.entities.Organization.get(orgId);
    if (!org || org.status === 'archived' || org.listing_status === 'archived' || org.listing_status === 'removed') {
      return Response.json({ error: 'Provider is not available for recommendations' }, { status: 404 });
    }

    let gainId: string | null = null;
    let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
    if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
    if (identities[0]?.gain_id) gainId = identities[0].gain_id;

    const publicIdentity = visibility === 'public';
    const clientType = CLIENT_TYPES.has(body.client_type) ? body.client_type : null;
    const engagementSize = ENGAGEMENT_SIZES.has(body.engagement_size) ? body.engagement_size : null;
    const cycleYear = Number(body.cycle_year);
    const safeCycleYear = Number.isFinite(cycleYear) && cycleYear >= 1900 && cycleYear <= 2100 ? cycleYear : null;
    const recommenderOrg = cleanText(body.recommender_org, 250);
    const recommenderTitle = cleanText(body.recommender_title, 250);

    const recommendation = await base44.asServiceRole.entities.Recommendation.create({
      org_id: orgId,
      headline: cleanText(body.headline, 180) || null,
      recommendation_text: recommendationText,
      relationship_type: relationshipType,
      project_name: cleanText(body.project_name, 250) || null,
      project_type: cleanText(body.project_type, 250) || null,
      client_type: clientType,
      cycle_year: safeCycleYear,
      region: cleanText(body.region, 150) || null,
      service_category_slugs: cleanStrings(body.service_category_slugs, 30, 100),
      strength_tags: cleanStrings(body.strength_tags, 20, 100),
      engagement_size: engagementSize,
      repeat_client: body.repeat_client === true,
      would_serve_as_reference: body.would_serve_as_reference === true,
      visibility,
      public_recommender_name: publicIdentity ? cleanText(user.full_name || user.name || '', 200) || null : null,
      public_recommender_org: publicIdentity ? recommenderOrg || null : null,
      public_recommender_title: publicIdentity ? recommenderTitle || null : null,
      status: 'pending',
      verification_status: 'pending',
      verification_method: 'self_attested',
      dispute_status: 'none',
    });

    await base44.asServiceRole.entities.RecommendationVerification.create({
      recommendation_id: recommendation.id,
      recommender_user_id: user.id,
      recommender_gain_id: gainId,
      recommender_email: String(user.email).trim().toLowerCase(),
      recommender_name: cleanText(user.full_name || user.name || '', 200) || null,
      recommender_org: recommenderOrg || null,
      recommender_title: recommenderTitle || null,
      evidence_type: 'none',
      verification_status: 'pending',
    });

    return Response.json({ success: true, recommendation_id: recommendation.id });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Unable to submit recommendation' }, { status: 500 });
  }
}
