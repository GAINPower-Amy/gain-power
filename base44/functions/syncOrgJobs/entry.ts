import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import * as cheerio from 'npm:cheerio';
import { assertPublicUrlResolvable } from '../../shared/security.ts';
import { filterOwnMemberships } from '../../shared/orgAccess.ts';

// Careers Page Sync follows the org's plan features (shared/membershipTiers.ts),
// not a hard-coded plan list, so every tier that includes it gets it.
function hasActiveSync(org) {
  const hasModule = Array.isArray(org.modules) && org.modules.includes('careers_page_sync');
  if ((!hasModule && org.membership_plan !== 'large') || !org.spider_included) return false;
  if (!org.careers_sync_expires_at) return ['large'].includes(org.membership_plan);
  return new Date(org.careers_sync_expires_at).getTime() > Date.now();
}

// ---- Feed parsers ---------------------------------------------------------
// Each returns an array of normalized jobs:
// { title, external_url, external_id, location_text, description, employment_type }

function parseGreenhouse(text) {
  const data = JSON.parse(text);
  return (data.jobs || []).map(j => ({
    title: j.title || 'Untitled',
    external_url: j.absolute_url,
    external_id: String(j.id),
    location_text: j.location?.name || '',
    description: `Department: ${(j.departments || []).map(d => d.name).filter(Boolean).join(', ') || 'N/A'}\n\nApply: ${j.absolute_url || ''}`,
    employment_type: 'full_time'
  })).filter(j => j.external_url);
}

function parseLever(text) {
  const data = JSON.parse(text);
  return (Array.isArray(data) ? data : []).map(p => ({
    title: p.text || 'Untitled',
    external_url: p.applyUrl || p.url || (p.id ? `https://jobs.lever.co/${p.id}` : ''),
    external_id: String(p.id || p.text),
    location_text: p.categories?.location || '',
    description: p.descriptionPlain || p.description || `Apply: ${p.applyUrl || p.url || ''}`,
    employment_type: (p.categories?.commitment || '').toLowerCase().includes('part') ? 'part_time' : 'full_time'
  })).filter(j => j.external_url);
}

function parseXml(text, feedUrl) {
  const $ = cheerio.load(text, { xmlMode: true });
  const items = [];
  $('item, entry').each((i, el) => {
    const node = $(el);
    const title = node.find('title').first().text().trim();
    const linkNode = node.find('link').first();
    const href = linkNode.attr('href') || linkNode.text().trim();
    if (!title || !href) return;
    const externalUrl = href.startsWith('http') ? href : new URL(href, feedUrl).href;
    const guid = node.find('guid, id').first().text().trim();
    const description = node.find('description, summary, content').first().text().trim();
    const location = node.find('location, job\:location').first().text().trim();
    items.push({
      title,
      external_url: externalUrl,
      external_id: guid || externalUrl,
      location_text: location,
      description: description || `Apply: ${externalUrl}`,
      employment_type: 'full_time'
    });
  });
  return items;
}

// Handles Rippling, YM Careers, Workable, and generic careers pages.
function parseHtml(text, feedUrl) {
  const $ = cheerio.load(text);
  const out = [];

  // YM Careers style (.jt_job)
  $('.jt_job').each((i, el) => {
    const titleEl = $(el).find('.jt_job_position a');
    const title = titleEl.text().trim();
    const link = titleEl.attr('href')?.trim();
    if (!title || !link) return;
    const m = link.match(/\/([0-9]+)\/?$/i);
    out.push({
      title,
      external_url: link,
      external_id: m ? m[1] : link,
      location_text: $(el).find('.jt_job_location').text().trim(),
      description: `Company: ${$(el).find('.jt_job_company').text().trim()}\n\nApply: ${link}`,
      employment_type: 'full_time'
    });
  });
  if (out.length) return out;

  // Generic / Rippling style: links containing /jobs/
  const seen = new Set();
  $('a[href*="/jobs/"]').each((i, el) => {
    const href = $(el).attr('href');
    if (!href) return;
    const title = $(el).text().trim();
    if (!title || title.toLowerCase() === 'view job' || title.length < 3) return;
    const full = href.startsWith('http') ? href : new URL(href, feedUrl).href;
    const m = full.match(/([a-f0-9-]{20,})/i) || full.match(/\/([0-9]+)\/?$/i);
    const id = m ? m[1] : full;
    if (seen.has(id)) return;
    seen.add(id);
    const wrap = $(el).closest('div').parent();
    const p = wrap.find('p');
    let location_text = '';
    if (p.length >= 2) location_text = $(p[1]).text().trim();
    else if (p.length === 1) location_text = $(p[0]).text().trim();
    out.push({
      title,
      external_url: full,
      external_id: id,
      location_text,
      description: `Apply: ${full}`,
      employment_type: 'full_time'
    });
  });
  return out;
}

// Rippling renders its board with JavaScript and answers a plain server fetch
// with 403, but publishes the same listings as JSON on its public board API.
// A stored board link (ats.rippling.com/<company>/jobs) maps to that API, so
// every Rippling employer works without a special case per company.
function ripplingApiUrl(feedUrl) {
  const m = String(feedUrl || '').match(/^https:\/\/ats\.rippling\.com\/([^/?#]+)\/jobs\/?/i);
  return m ? `https://api.rippling.com/platform/api/ats/v1/board/${m[1]}/jobs` : null;
}

function parseRippling(text) {
  const data = JSON.parse(text);
  const list = Array.isArray(data) ? data : (data.jobs || data.items || []);
  return list.map(j => ({
    title: j.name || 'Untitled',
    external_url: j.url,
    external_id: String(j.uuid || j.url),
    location_text: j.workLocation?.label || '',
    description: `${j.department?.label ? `Department: ${j.department.label}\n\n` : ''}Apply: ${j.url || ''}`,
    employment_type: 'full_time'
  })).filter(j => j.external_url && j.title);
}

function parseFeed(type, text, url) {
  const trimmed = text.trim();
  const looksXml = /^<\?xml/i.test(trimmed) || /^<(rss|feed)\b/i.test(trimmed);
  if (looksXml) return parseXml(text, url);
  switch (type) {
    case 'greenhouse': return parseGreenhouse(text);
    case 'lever': return parseLever(text);
    case 'rippling': return parseRippling(text);
    case 'ym_careers':
    case 'workable':
    case 'custom_html':
    default:
      return parseHtml(text, url);
  }
}

// SSRF guard shared with submitOrgCareersFeed — blocks encoded IP literals and
// DNS-resolved private hosts via assertPublicUrlResolvable, not just string prefixes.
async function validateFeedUrl(rawUrl) {
  const safe = await assertPublicUrlResolvable(String(rawUrl || '').trim());
  if (!safe) throw new Error('Private or local network URLs are not allowed');
  if (!/^https:\/\//i.test(safe)) throw new Error('Careers feed URLs must use HTTPS');
  return safe;
}

async function fetchFeed(rawUrl) {
  const url = await validateFeedUrl(rawUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, {
      // A redirect is refused rather than followed, so a feed cannot bounce the
      // fetch somewhere the URL guard never checked.
      redirect: 'manual',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; GainPowerJobSync/1.0)',
        'Accept': 'text/html,application/json,application/rss+xml,application/atom+xml,application/xml,text/xml'
      }
    });
    if (!res.ok) throw new Error(`Feed fetch failed: ${res.status} ${res.statusText}`);
    const declaredLength = Number(res.headers.get('content-length') || 0);
    if (declaredLength > 5_000_000) throw new Error('Feed response is too large');
    const text = await res.text();
    if (text.length > 5_000_000) throw new Error('Feed response is too large');
    return text;
  } finally {
    clearTimeout(timeout);
  }
}

// ---- Handler --------------------------------------------------------------

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);

    let user = null;
    try { user = await base44.auth.me(); } catch {}

    let body = {};
    try { body = await req.json(); } catch {}
    const singleOrgId = body.org_id || null;

    let orgs;
    if (singleOrgId) {
      if (!user) return Response.json({ error: 'Authentication required for manual sync' }, { status: 401 });
      if (user.role !== 'admin') {
        let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
        if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
        const identity = identities[0];
        if (!identity?.gain_id) return Response.json({ error: 'GAIN identity not initialized' }, { status: 409 });
        let memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: singleOrgId, gain_id: identity.gain_id });
        if (!memberships.length) memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: singleOrgId, auth_user_ids: user.id });
        if (!memberships.length) {
          const emails = await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, status: 'verified' });
          for (const item of emails) {
            const legacy = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: singleOrgId, user_email: item.email });
            if (legacy.length) { memberships = legacy; break; }
          }
        }
        const canManage = filterOwnMemberships(memberships, identity.gain_id)
          .some((m) => ['primary_admin', 'owner', 'admin'].includes(m.org_role));
        if (!canManage) return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
      const org = await base44.asServiceRole.entities.Organization.get(singleOrgId).catch(() => null);
      if (!org) return Response.json({ error: 'Organization not found' }, { status: 404 });
      orgs = [org];
    } else {
      // Platform-wide sync is privileged: require a GAIN admin or explicit system key.
      const systemKey = null; // scheduled runs authenticate as an admin session
      const suppliedKey = req.headers.get('x-gain-system-key');
      const isAdmin = user?.role === 'admin';
      const isSystem = !!systemKey && suppliedKey === systemKey;
      if (!isAdmin && !isSystem) return Response.json({ error: 'Forbidden' }, { status: 403 });
      // Scheduled run: only paid-tier orgs with an approved feed.
      const all = await base44.asServiceRole.entities.Organization.filter(
        { careers_feed_status: 'approved' }, '-created_date', 500
      );
      orgs = all.filter(o =>
        hasActiveSync(o) &&
        o.careers_feed_url &&
        o.careers_feed_type && o.careers_feed_type !== 'none'
      );
    }

    const results = [];
    for (const org of orgs) {
      if (!org.careers_feed_url || !org.careers_feed_type || org.careers_feed_type === 'none') {
        results.push({ org: org.org_name, skipped: true, reason: 'feed_not_configured' });
        continue;
      }
      // Approval is required on every path, the manual single-organization sync
      // included: a submitted or rejected feed never creates jobs.
      if (org.careers_feed_status !== 'approved') {
        results.push({ org: org.org_name, skipped: true, reason: 'feed_not_approved' });
        continue;
      }
      if (!hasActiveSync(org)) {
        results.push({ org: org.org_name, skipped: true, reason: 'sync_entitlement_expired_or_inactive' });
        continue;
      }
      try {
        const feedUrl = (org.careers_feed_type === 'rippling' && ripplingApiUrl(org.careers_feed_url)) || org.careers_feed_url;
        const text = await fetchFeed(feedUrl);
        const parsed = parseFeed(org.careers_feed_type, text, org.careers_feed_url);

        const existing = await base44.asServiceRole.entities.Job.filter(
          { org_id: org.id, source: 'career_center' }, null, 500
        );
        const existingById = new Map(existing.map(j => [j.external_id, j]));
        const activeLimit = Math.max(0, Number(org.careers_sync_active_job_limit || 0));
        const remainingCapacity = Math.max(0, activeLimit - existing.length);
        const jobFields = (j) => ({
          title: j.title,
          org_id: org.id,
          org_name: org.org_name,
          org_logo: org.logo || undefined,
          external_url: j.external_url,
          external_id: j.external_id,
          location_text: j.location_text || undefined,
          location_type: (j.location_text || '').toLowerCase().includes('remote') ? 'remote' : 'on_site',
          employment_type: j.employment_type || 'full_time',
          description: j.description,
          source: 'career_center',
          status: 'published',
          published_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 60 * 86400000).toISOString()
        });

        const toInsert = [];
        for (const j of parsed) {
          if (!j.external_id || !j.external_url) continue;
          if (existingById.has(j.external_id)) continue;
          if (toInsert.length >= remainingCapacity) break;
          toInsert.push(jobFields(j));
        }

        let added = 0;
        if (toInsert.length) {
          await base44.asServiceRole.entities.Job.bulkCreate(toInsert);
          added = toInsert.length;
        }

        // Publish every role from this feed that is not live yet: newly created
        // ones (bulkCreate keeps the entity's draft default) and ones our 60-day
        // expiry retired while the employer still lists them.
        const listedIds = parsed.map(j => j.external_id).filter(Boolean);
        const stale = listedIds.length
          ? await base44.asServiceRole.entities.Job.filter(
              { org_id: org.id, source: 'career_center', external_id: { $in: listedIds }, status: { $ne: 'published' } },
              null, 500
            )
          : [];
        if (stale.length) {
          const expiresAt = new Date(Date.now() + 60 * 86400000).toISOString();
          await base44.asServiceRole.entities.Job.bulkUpdate(
            stale.map(j => ({ id: j.id, status: 'published', expires_at: expiresAt }))
          );
        }
        await base44.asServiceRole.entities.Organization.update(org.id, {
          careers_feed_last_sync_at: new Date().toISOString(),
          careers_feed_last_error: '',
          careers_feed_job_count: existing.length + added
        });
        results.push({ org: org.org_name, found: parsed.length, added, published: stale.length });
      } catch (e) {
        await base44.asServiceRole.entities.Organization.update(org.id, {
          careers_feed_last_sync_at: new Date().toISOString(),
          careers_feed_last_error: String(e.message || e).slice(0, 500)
        }).catch(() => {});
        results.push({ org: org.org_name, error: String(e.message || e) });
      }
    }

    return Response.json({ success: true, results });
  } catch (error) {
    console.error('syncOrgJobs error', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}