import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json();

    const { event, data, old_data } = payload;
    const entityName = event?.entity_name;

    // Only act on newly-published content
    const isNowPublished = data?.status === 'published';
    const wasAlreadyPublished = old_data?.status === 'published';

    if (!isNowPublished) return Response.json({ ok: true });
    if (event?.type === 'update' && wasAlreadyPublished) return Response.json({ ok: true });

    const orgId = data?.org_id;
    if (!orgId) return Response.json({ ok: true });

    // Get all followers of this org
    const followers = await base44.asServiceRole.entities.OrgFollow.filter({ org_id: orgId });
    if (!followers.length) return Response.json({ ok: true });

    const isEvent = entityName === 'Event';
    const type = isEvent ? 'org_event' : 'org_article';
    const orgName = data?.org_name || 'An organization you follow';
    const title = isEvent
      ? `${orgName} published a new event`
      : `${orgName} published a new article`;
    const message = data?.title || data?.name || '';
    const link = isEvent
      ? `/EventDetail?id=${event.entity_id}`
      : `/PostDetail?id=${event.entity_id}`;

    // Create notifications in parallel
    await Promise.all(
      followers.map((f) =>
        base44.asServiceRole.entities.Notification.create({
          user_email: f.user_email,
          type,
          title,
          message,
          link,
          actor_name: orgName,
          actor_avatar: '',
          is_read: false,
        })
      )
    );

    return Response.json({ ok: true, notified: followers.length });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});