import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
// Entity automation on MemberPost create/update. The request body is treated only
// as a pointer to the record; moderation decisions are always based on canonical data.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const payload = await req.json().catch(() => ({}));
    const postId = payload?.event?.entity_id || payload?.data?.id;
    if (!postId) return Response.json({ skipped: true, reason: 'missing_post_id' });

    const post = await base44.asServiceRole.entities.MemberPost.get(postId).catch(() => null);
    if (!post?.body) return Response.json({ skipped: true, reason: 'post_not_found_or_no_body' });
    if (post.status !== 'published') return Response.json({ skipped: true, reason: 'not_published' });

    const body = String(post.body).slice(0, 2000);
    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt:
        'You are a content moderator for a professional pro-democracy community network. ' +
        'Classify the following member post. Flag it ONLY if it contains any of: ' +
        'spam or scam or promotional junk, harassment or personal attacks, hate speech, ' +
        'threats of violence, sexual or explicit content, or doxxing of private personal information. ' +
        'Do NOT flag normal political discussion, opinions, questions, resources, or mild profanity. ' +
        'Respond as JSON with fields: flag (boolean), category (one of: spam, harassment, hate, threat, explicit, doxxing, or none), reason (one short sentence, or empty).\n\n' +
        'Post:\n"""' + body + '"""',
      response_json_schema: {
        type: 'object',
        properties: {
          flag: { type: 'boolean' },
          category: { type: 'string' },
          reason: { type: 'string' }
        }
      }
    });

    const verdict = result?.data || result;
    const flag = !!verdict?.flag;
    const category = verdict?.category && verdict.category !== 'none' ? verdict.category : '';
    const reason = verdict?.reason || '';

    if (flag) {
      const moderationReason = (category ? category.toUpperCase() + ': ' : '') + (reason || 'Auto-flagged by AI moderation');
      // Re-read immediately before the privileged state change so a concurrent edit
      // cannot cause us to moderate a stale draft/unpublished record.
      const latest = await base44.asServiceRole.entities.MemberPost.get(post.id).catch(() => null);
      if (!latest || latest.status !== 'published' || latest.body !== post.body) {
        return Response.json({ skipped: true, reason: 'post_changed_during_moderation' });
      }
      await base44.asServiceRole.entities.MemberPost.update(post.id, {
        status: 'pending_approval',
        moderation_reason: moderationReason
      });
      return Response.json({ success: true, flagged: true, category });
    }
    return Response.json({ success: true, flagged: false });
  } catch (error) {
    console.error('moderateMemberPost error', error);
    return Response.json({ error: error?.message || 'moderation failed' }, { status: 500 });
  }
});
