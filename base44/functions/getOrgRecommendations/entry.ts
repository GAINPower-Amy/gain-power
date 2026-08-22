import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const PUBLIC_FIELDS = [
  'id','org_id','headline','recommendation_text','relationship_type','project_name','project_type',
  'client_type','cycle_year','project_date','region','service_category_slugs','strength_tags','engagement_size',
  'repeat_client','would_serve_as_reference','visibility','public_recommender_name','public_recommender_org',
  'public_recommender_title','status','verification_status','verification_method','published_at','response_text',
  'response_date','dispute_status','created_date'
];

const project = (record: any) => Object.fromEntries(
  PUBLIC_FIELDS.filter((key) => key in record).map((key) => [key, record[key]])
);

export default async function(req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const orgId = String(body.org_id || '').trim();
    if (!orgId) return Response.json({ error: 'org_id is required' }, { status: 400 });

    const org = await base44.asServiceRole.entities.Organization.get(orgId);
    if (!org || org.status === 'archived' || org.listing_status === 'archived' || org.listing_status === 'removed') {
      return Response.json({ error: 'Not found' }, { status: 404 });
    }

    let user: any = null;
    let approvedMember = false;
    try {
      user = await base44.auth.me();
      if (user?.role === 'admin') approvedMember = true;
      else if (user?.email) {
        const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ user_email: user.email, status: 'approved' }, null, 1);
        approvedMember = profiles.length > 0;
      }
    } catch (_) {
      user = null;
    }

    const records = await base44.asServiceRole.entities.Recommendation.filter(
      { org_id: orgId, status: 'published' },
      '-published_at',
      100
    );

    const results = records
      .filter((record: any) => record.visibility !== 'members_only' || approvedMember)
      .map((record: any) => {
        const clean: any = project(record);
        if (record.visibility === 'verified_anonymous') {
          delete clean.public_recommender_name;
          delete clean.public_recommender_org;
          delete clean.public_recommender_title;
        }
        return clean;
      });

    return Response.json({ results, viewer: approvedMember ? 'member' : 'public' });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Unable to load recommendations' }, { status: 500 });
  }
}
