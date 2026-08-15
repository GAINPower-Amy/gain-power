import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

function validateFeedUrl(rawUrl) {
  const url = new URL(String(rawUrl || '').trim());
  if (url.protocol !== 'https:') throw new Error('Careers feed URLs must use HTTPS');
  const host = url.hostname.toLowerCase();
  if (
    host === 'localhost' || host === '0.0.0.0' || host === '127.0.0.1' || host === '::1' ||
    host === '169.254.169.254' || /^10\./.test(host) || /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  ) throw new Error('Private or local network URLs are not allowed');
  return url.href;
}

const ALLOWED_TYPES = new Set(['greenhouse', 'lever', 'rippling', 'ym_careers', 'workable', 'custom_html']);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { org_id, careers_feed_url, careers_feed_type } = await req.json();
    if (!org_id || !ALLOWED_TYPES.has(careers_feed_type)) {
      return Response.json({ error: 'Organization and valid feed type are required' }, { status: 400 });
    }

    const memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id, user_email: user.email });
    const canManage = user.role === 'admin' || memberships.some((m) => m.org_role === 'owner' || m.org_role === 'admin');
    if (!canManage) return Response.json({ error: 'Forbidden' }, { status: 403 });

    const org = await base44.asServiceRole.entities.Organization.get(org_id);
    if (!org) return Response.json({ error: 'Organization not found' }, { status: 404 });
    if (!org.spider_included) return Response.json({ error: 'Your current plan does not include Careers Page Sync' }, { status: 403 });

    const safeUrl = validateFeedUrl(careers_feed_url);
    await base44.asServiceRole.entities.Organization.update(org.id, {
      careers_feed_url: safeUrl,
      careers_feed_type,
      careers_feed_status: 'pending',
      careers_feed_submitted_at: new Date().toISOString(),
      careers_feed_last_error: '',
    });

    return Response.json({ success: true, status: 'pending' });
  } catch (error) {
    console.error('submitOrgCareersFeed error', error);
    return Response.json({ error: error?.message || 'Unable to submit careers feed' }, { status: 400 });
  }
});