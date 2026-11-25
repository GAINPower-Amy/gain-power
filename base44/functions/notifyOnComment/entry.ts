import { createClientFromRequest } from 'npm:@base44/sdk@0.8.21';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
import { creatorEmail } from '../../shared/creatorContact.ts';
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const payload = await req.json();

    const { event, data } = payload;
    if (event?.type !== 'create') return Response.json({ ok: true });

    const commentId = event?.entity_id || data?.id;
    if (!commentId) return Response.json({ ok: true, skipped: 'missing_comment_id' });
    const comment = await base44.asServiceRole.entities.PostComment.get(commentId).catch(() => null);
    if (!comment?.post_id || !comment?.post_type) return Response.json({ ok: true, skipped: 'comment_not_found' });

    // Look up the original post to find the author
    let postAuthorEmail = null;
    let postTitle = null;

    if (comment.post_type === 'member_post') {
      const posts = await base44.asServiceRole.entities.MemberPost.filter({ id: comment.post_id });
      if (posts[0]) {
        postAuthorEmail = posts[0].author_email;
        postTitle = posts[0].title || posts[0].body?.slice(0, 60) || 'your post';
      }
    } else if (comment.post_type === 'org_post') {
      const posts = await base44.asServiceRole.entities.Post.filter({ id: comment.post_id });
      if (posts[0]) {
        postAuthorEmail = posts[0].author_email || (await creatorEmail(base44, posts[0]));
        postTitle = posts[0].title || 'your post';
      }
    }

    // Don't notify if commenting on own post
    if (!postAuthorEmail || postAuthorEmail === comment.author_email) {
      return Response.json({ ok: true });
    }

    const notificationLink = `/PostDetail?id=${comment.post_id}&comment_id=${comment.id}`;
    const existing = await base44.asServiceRole.entities.Notification.filter({
      user_email: postAuthorEmail,
      type: 'comment',
      link: notificationLink,
    });
    if (existing.length) return Response.json({ ok: true, skipped: 'already_notified' });

    await base44.asServiceRole.entities.Notification.create({
      user_email: postAuthorEmail,
      type: 'comment',
      title: `${comment.author_name || 'Someone'} commented on your post`,
      message: comment.body?.slice(0, 120) || '',
      link: notificationLink,
      actor_name: comment.author_name || '',
      actor_avatar: comment.author_headshot || '',
      is_read: false,
    });

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});