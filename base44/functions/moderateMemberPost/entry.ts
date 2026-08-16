import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

// Entity automation on MemberPost create.
// Auto-flags new feed posts via AI: spam, scams, harassment, hate, threats,
// explicit content, or doxxing. Flagged posts are hidden (status -> pending_approval)
// with a moderation_reason, so the admin review queue can act on them. Clean posts
// stay published. Political opinions and normal discussion are NOT flagged.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { event, data } = await req.json();

    let post = data;
    if ((!post || !post.body) && event?.entity_id) {
      try { post = await base44.asServiceRole.entities.MemberPost.get(event.entity_id); } catch (e) {}
    }
    if (!post || !post.body) return Response.json({ skipped: true, reason: 'no_body' });
    // Only moderate posts that are currently live (drafts/pending need no check)
    if (post.status !== 'published') return Response.json({ skipped: true, reason: 'not_published' });

    const body = String(post.body || '').slice(0, 2000);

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

    const verdict = (result && result.data) ? result.data : result;
    const flag = !!(verdict && verdict.flag);
    const category = (verdict && verdict.category && verdict.category !== 'none') ? verdict.category : '';
    const reason = (verdict && verdict.reason) || '';

    if (flag) {
      const moderationReason = (category ? category.toUpperCase() + ': ' : '') + (reason || 'Auto-flagged by AI moderation');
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