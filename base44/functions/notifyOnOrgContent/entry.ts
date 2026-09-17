import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const payload = await req.json().catch(() => ({}));
    const entityName = payload?.event?.entity_name;
    const entityId = payload?.event?.entity_id || payload?.data?.id;
    if (!entityName || !entityId) return Response.json({ ok: true, skipped: 'missing_event_identity' });
    if (!['Event', 'Post'].includes(entityName)) return Response.json({ ok: true, skipped: 'unsupported_entity' });

    // Never trust caller-supplied publication/org/title fields. Re-read the actual record.
    const entityApi = base44.asServiceRole.entities[entityName];
    const record = await entityApi.get(entityId).catch(() => null);
    if (!record || record.status !== 'published' || !record.org_id) {
      return Response.json({ ok: true, skipped: 'record_not_published' });
    }

    const org = await base44.asServiceRole.entities.Organization.get(record.org_id).catch(() => null);
    if (!org || org.status === 'archived' || ['archived', 'removed'].includes(org.listing_status)) {
      return Response.json({ ok: true, skipped: 'org_not_public' });
    }

    const followers = await base44.asServiceRole.entities.OrgFollow.filter({ org_id: record.org_id });
    if (!followers.length) return Response.json({ ok: true, notified: 0 });

    const isEvent = entityName === 'Event';
    const type = isEvent ? 'org_event' : 'org_article';
    const orgName = org.org_name || record.org_name || 'An organization you follow';
    const title = isEvent ? `${orgName} published a new event` : `${orgName} published a new article`;
    const message = record.title || record.name || '';
    const link = isEvent ? `/EventDetail?id=${record.id}` : `/PostDetail?id=${record.id}`;

    let notified = 0;
    for (const follower of followers) {
      if (!follower.user_email) continue;
      const existing = await base44.asServiceRole.entities.Notification.filter({
        user_email: follower.user_email,
        type,
        link,
      });
      if (existing.length) continue;
      await base44.asServiceRole.entities.Notification.create({
        user_email: follower.user_email,
        type,
        title,
        message,
        link,
        actor_name: orgName,
        actor_avatar: org.logo || '',
        is_read: false,
      });
      notified++;
    }

    return Response.json({ ok: true, notified });
  } catch (error) {
    return Response.json({ error: error?.message || 'Unable to notify followers' }, { status: 500 });
  }
});
