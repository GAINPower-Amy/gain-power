import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const MAX_ORG_IDS = 200;
const cleanId = (value: unknown) => String(value || '').trim().slice(0, 100);

export default async function(req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const orgIds = Array.from(new Set(
      (Array.isArray(body.org_ids) ? body.org_ids : [])
        .slice(0, MAX_ORG_IDS)
        .map(cleanId)
        .filter(Boolean)
    ));

    if (!orgIds.length) return Response.json({ signals: {} });

    const records = await base44.asServiceRole.entities.Recommendation.filter(
      { org_id: { $in: orgIds }, status: 'published' },
      '-published_at',
      1000
    );

    const signals: Record<string, any> = {};
    for (const orgId of orgIds) {
      signals[orgId] = {
        recommendation_count: 0,
        verified_count: 0,
        repeat_relationship_count: 0,
        reference_available_count: 0,
        top_strength_tags: [],
        top_service_slugs: [],
        most_recent_published_at: null,
      };
    }

    const strengthCounts = new Map<string, Map<string, number>>();
    const serviceCounts = new Map<string, Map<string, number>>();

    for (const record of records) {
      const orgId = cleanId(record.org_id);
      if (!signals[orgId]) continue;
      const signal = signals[orgId];
      signal.recommendation_count += 1;
      if (record.verification_status === 'verified') signal.verified_count += 1;
      if (record.repeat_client === true) signal.repeat_relationship_count += 1;
      if (record.would_serve_as_reference === true) signal.reference_available_count += 1;
      if (!signal.most_recent_published_at && record.published_at) signal.most_recent_published_at = record.published_at;

      if (!strengthCounts.has(orgId)) strengthCounts.set(orgId, new Map());
      for (const rawTag of Array.isArray(record.strength_tags) ? record.strength_tags.slice(0, 20) : []) {
        const tag = String(rawTag || '').trim().slice(0, 100);
        if (!tag) continue;
        const map = strengthCounts.get(orgId)!;
        map.set(tag, (map.get(tag) || 0) + 1);
      }

      if (!serviceCounts.has(orgId)) serviceCounts.set(orgId, new Map());
      for (const rawSlug of Array.isArray(record.service_category_slugs) ? record.service_category_slugs.slice(0, 30) : []) {
        const slug = String(rawSlug || '').trim().slice(0, 100);
        if (!slug) continue;
        const map = serviceCounts.get(orgId)!;
        map.set(slug, (map.get(slug) || 0) + 1);
      }
    }

    for (const orgId of orgIds) {
      signals[orgId].top_strength_tags = Array.from(strengthCounts.get(orgId)?.entries() || [])
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 4)
        .map(([tag]) => tag);
      signals[orgId].top_service_slugs = Array.from(serviceCounts.get(orgId)?.entries() || [])
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .slice(0, 6)
        .map(([slug]) => slug);
    }

    return Response.json({ signals });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Unable to load marketplace trust signals' }, { status: 500 });
  }
}
