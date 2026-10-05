import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { assertPublicUrlResolvable } from '../../shared/security.ts';

// Shared SSRF guard: requires https, blocks private/loopback/link-local hosts
// (including encoded IP literals and DNS-resolved private results). The earlier
// inline string blocklist missed hex/octal/decimal IP encodings and DNS-rebinding.
async function validateFeedUrl(rawUrl) {
  const safe = await assertPublicUrlResolvable(String(rawUrl || '').trim());
  if (!safe) throw new Error('Careers feed URL must be a public HTTPS address');
  // assertPublicUrlResolvable accepts http too; careers feeds require https.
  if (!/^https:\/\//i.test(safe)) throw new Error('Careers feed URLs must use HTTPS');
  return safe;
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

    let canManage = user.role === 'admin';
    if (!canManage) {
      let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
      if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
      const identity = identities[0];
      if (!identity?.gain_id) return Response.json({ error: 'GAIN identity not initialized' }, { status: 409 });
      let memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id, gain_id: identity.gain_id });
      if (!memberships.length) memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id, auth_user_ids: user.id });
      if (!memberships.length) {
        const emails = await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, status: 'verified' });
        for (const item of emails) {
          const legacy = await base44.asServiceRole.entities.OrgMembership.filter({ org_id, user_email: item.email });
          if (legacy.length) { memberships = legacy; break; }
        }
      }
      canManage = memberships.some((m) => ['primary_admin', 'owner', 'admin'].includes(m.org_role));
    }
    if (!canManage) return Response.json({ error: 'Forbidden' }, { status: 403 });

    const org = await base44.asServiceRole.entities.Organization.get(org_id);
    if (!org) return Response.json({ error: 'Organization not found' }, { status: 404 });
    if (!org.spider_included) return Response.json({ error: 'Your current plan does not include Careers Page Sync' }, { status: 403 });

    const safeUrl = await validateFeedUrl(careers_feed_url);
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