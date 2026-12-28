import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { approvalRequired, isApprovedMember } from '../../shared/memberApproval.ts';
import { alertAdmins } from '../../shared/adminAlert.ts';

// Multiple concerns on one provider are GAIN Power's call. Nothing is changed
// automatically: staff are alerted and decide what happens next.
const CONCERN_ALERT_THRESHOLD = 3;

const RELATIONSHIPS = new Set(['paid_client','organization_hired','collaborator','partner','subcontractor','colleague','used_product','other']);
const VISIBILITIES = new Set(['public','members_only','verified_anonymous']);
const CLIENT_TYPES = new Set(['federal_candidate','statewide_candidate','state_legislative_candidate','local_candidate','ballot_measure','party_committee','pac_super_pac','independent_expenditure','nonprofit_501c3','nonprofit_501c4','labor_union','advocacy_organization','foundation_funder','government_office','coalition','membership_organization','other']);
const ENGAGEMENT_SIZES = new Set(['under_10k','10k_50k','50k_250k','250k_1m','1m_plus','prefer_not_to_say']);
const SENTIMENTS = new Set(['positive','concern']);
const cleanText = (value: unknown, max: number) => String(value || '').trim().slice(0, max);
const cleanStrings = (value: unknown, maxItems = 30, maxLen = 100) => Array.isArray(value) ? value.slice(0, maxItems).map((v) => cleanText(v, maxLen)).filter(Boolean) : [];

export default async function(req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id || !user?.email) return Response.json({ error: 'Authentication required' }, { status: 401 });
    if (!isApprovedMember(user)) return approvalRequired();
    const body = await req.json().catch(() => ({}));

    const orgId = cleanText(body.org_id, 100);
    const relationshipType = cleanText(body.relationship_type, 50);
    const visibility = cleanText(body.visibility || 'public', 50);
    const recommendationText = cleanText(body.recommendation_text, 4000);
    const directExperienceAttested = body.direct_experience_attested === true;
    if (!orgId || !recommendationText || !RELATIONSHIPS.has(relationshipType) || !VISIBILITIES.has(visibility) || !directExperienceAttested) {
      return Response.json({ error: 'A valid professional relationship, recommendation, visibility choice, and direct-experience attestation are required' }, { status: 400 });
    }

    const org = await base44.asServiceRole.entities.Organization.get(orgId);
    if (!org || org.status === 'archived' || org.listing_status === 'archived' || org.listing_status === 'removed') {
      return Response.json({ error: 'Provider is not available for recommendations' }, { status: 404 });
    }

    let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id }, null, 2);
    if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id }, null, 2);
    const identity = identities.find((item: any) => item?.gain_id && item?.status !== 'inactive' && item?.status !== 'archived');
    const gainId = identity?.gain_id || null;
    if (!gainId) return Response.json({ error: 'A valid GAIN ID is required to submit a recommendation' }, { status: 403 });

    const attributedIdentity = visibility !== 'verified_anonymous';
    const sentiment = SENTIMENTS.has(body.sentiment) ? body.sentiment : 'positive';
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
      public_recommender_name: attributedIdentity ? cleanText(user.full_name || user.name || '', 200) || null : null,
      public_recommender_org: attributedIdentity ? recommenderOrg || null : null,
      public_recommender_title: attributedIdentity ? recommenderTitle || null : null,
      sentiment,
      status: 'pending',
      // Positive reviews wait on the provider to approve; concerns go to GAIN Power
      // and the provider never gets to decide them.
      org_decision_at: null,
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
      direct_experience_attested: true,
      verification_contact_allowed: body.verification_contact_allowed !== false,
      evidence_type: 'none',
      verification_status: 'pending',
    });

    if (sentiment === 'concern') {
      try {
        const concerns = await base44.asServiceRole.entities.Recommendation.filter(
          { org_id: orgId, sentiment: 'concern', status: { $in: ['pending', 'published'] } },
          null,
          CONCERN_ALERT_THRESHOLD,
        );
        const concernCount = (concerns || []).length;
        if (concernCount >= CONCERN_ALERT_THRESHOLD) {
          await alertAdmins(base44, {
            kind: 'org_concern_reviews',
            title: `${org.org_name || 'A provider'} has ${concernCount} concerns on file`,
            body: 'Multiple members have raised concerns about this provider. Review them and decide what happens next. Nothing has been changed automatically.',
            path: `/OrgProfile?id=${orgId}`,
            external_id: `org-concerns-${orgId}-${CONCERN_ALERT_THRESHOLD}`,
            metadata: { org_id: orgId, org_name: org.org_name, concern_count: concernCount },
          });
        }
      } catch (error: any) {
        console.error('Concern alert failed:', error?.message);
      }
    }

    return Response.json({ success: true, recommendation_id: recommendation.id });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Unable to submit recommendation' }, { status: 500 });
  }
}