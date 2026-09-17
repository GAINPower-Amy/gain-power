import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const payload = await req.json().catch(() => ({}));
    const articleId = payload?.event?.entity_id || payload?.data?.id;
    if (!articleId) return Response.json({ success: true, skipped: 'missing_article_id' });
    const article = await base44.asServiceRole.entities.ThoughtLeadership.get(articleId).catch(() => null);
    if (!article?.author_email || article.status !== 'published') return Response.json({ success: true, skipped: 'article_not_published' });

    const existing = await base44.asServiceRole.entities.Badge.filter({ user_email: article.author_email, badge_name: 'Thought Leader' });
    if (!existing.length) {
      await base44.asServiceRole.entities.Badge.create({ user_email: article.author_email, badge_name: 'Thought Leader', badge_icon: '💡', category: 'skill_achievement', description: 'You shared your expertise with the GAIN Power community.', status: 'pending', earned_at: new Date().toISOString() });
      await base44.asServiceRole.entities.Notification.create({ user_email: article.author_email, type: 'badge', title: 'You earned a new badge!', message: "You earned the 'Thought Leader' badge. You shared your expertise with the GAIN Power community.", link: `/member/${encodeURIComponent(article.author_email)}`, is_read: false, actor_name: 'System', actor_avatar: '💡' });
    }
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error?.message || 'Unable to process thought leadership badge' }, { status: 500 });
  }
});
