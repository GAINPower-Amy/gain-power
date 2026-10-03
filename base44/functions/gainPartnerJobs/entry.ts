import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

// Server-to-server job sync from the GAIN Power ATS (TalentFlow).
// Mirrors an ATS job onto the public job board as a normal 'internal' job, so the
// existing paid-publish rules (enforceJobPublishCredit) apply unchanged.
//
// Safety rules:
//  - requires the shared secret and the connected app's 'job_publishing' scope
//  - the organization must have an APPROVED admin claim, and the ATS company owner
//    must be that claimed admin (matched by canonical GAIN identity)
//  - an ATS job id can only ever update the job it created, under the same org
//  - never sets featured/boost/credit/contact fields; never creates a published
//    job for an org without an org_id (which would skip the credit gate)

const APP_KEY = 'gainpower_ats';
const SCOPE = 'job_publishing';

function safeEqual(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

const text = (v: unknown, n: number) => String(v ?? '').replace(/<[^>]*>/g, '').trim().slice(0, n);
const normEmail = (v: unknown) => String(v ?? '').trim().toLowerCase().slice(0, 254);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const EMPLOYMENT: Record<string, string> = {
  full_time: 'full_time', part_time: 'part_time', contract: 'contract', internship: 'intern', freelance: 'contract',
};
const LOCATION_TYPE: Record<string, string> = { remote: 'remote', hybrid: 'hybrid', onsite: 'on_site' };
const STATUS: Record<string, string> = { published: 'published', paused: 'published', closed: 'expired', draft: 'draft' };

function validApplyUrl(v: unknown) {
  try {
    const u = new URL(String(v));
    if (u.protocol !== 'https:') return null;
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(u.hostname) || u.hostname === 'localhost') return null;
    return u.toString().slice(0, 1000);
  } catch { return null; }
}

export default async function (req: Request) {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });

    const expected = Deno.env.get('GAIN_PARTNER_SECRET') || '';
    if (!expected) return Response.json({ error: 'Partner integration not configured' }, { status: 503 });
    if (!safeEqual(req.headers.get('x-gain-partner-secret') || '', expected)) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const base44 = createClientFromRequest(req);
    const svc = base44.asServiceRole;
    const body = await req.json().catch(() => ({}));
    if (body?.action !== 'upsert_job') return Response.json({ error: 'Invalid request' }, { status: 400 });

    const atsJobId = text(body.ats_job_id, 120);
    const orgId = text(body.gain_org_id, 120);
    const ownerEmail = normEmail(body.owner_email);
    const j = body.job || {};
    if (!atsJobId || !orgId || !ownerEmail) return Response.json({ ok: false, reason: 'invalid_request' }, { status: 400 });

    const apps = await svc.entities.GAINConnectedApp.filter({ app_key: APP_KEY }, null, 1);
    const app = apps[0];
    if (!app || !['pilot', 'active'].includes(app.status) || !(app.allowed_scopes || []).includes(SCOPE)) {
      return Response.json({ ok: false, reason: 'partner_not_enabled' }, { status: 403 });
    }

    const org = await svc.entities.Organization.get(orgId).catch(() => null);
    if (!org) return Response.json({ ok: false, reason: 'org_not_found' });
    if (org.claim_status !== 'approved' || !org.claimed_by_gain_id) return Response.json({ ok: false, reason: 'org_not_claimed' });
    if (['archived', 'removed'].includes(org.listing_status) || org.organization_status === 'closed') {
      return Response.json({ ok: false, reason: 'org_not_active' });
    }

    const identities = await svc.entities.GAINIdentity.filter({ user_email: ownerEmail, status: 'active' }, null, 2);
    if (identities.length !== 1 || identities[0].gain_id !== org.claimed_by_gain_id) {
      return Response.json({ ok: false, reason: 'owner_mismatch' });
    }

    const applyUrl = validApplyUrl(j.apply_url);
    const title = text(j.title, 200);
    if (!applyUrl || !title) return Response.json({ ok: false, reason: 'invalid_job' }, { status: 400 });

    const desiredStatus = STATUS[String(j.status)] || 'draft';
    const externalId = `ats:${atsJobId}`;

    const existing = (await svc.entities.Job.filter({ external_id: externalId }, null, 2))[0];
    if (existing && (existing.org_id !== orgId || existing.source !== 'internal')) {
      return Response.json({ ok: false, reason: 'job_conflict' });
    }

    const closing = j.closing_date ? new Date(String(j.closing_date)) : null;
    const expiresAt = closing && !isNaN(closing.getTime())
      ? closing.toISOString()
      : new Date(Date.now() + 90 * 86400000).toISOString();

    const fields: Record<string, unknown> = {
      title,
      description: text(j.description, 20000) || undefined,
      job_requirements: text(j.requirements, 10000) || undefined,
      location_text: text(j.location, 200) || undefined,
      location_type: LOCATION_TYPE[String(j.location_type)] || undefined,
      employment_type: EMPLOYMENT[String(j.employment_type)] || 'full_time',
      entry_level: j.experience_level === 'entry',
      salary_range_from: j.salary_min ? String(Math.round(Number(j.salary_min))) : undefined,
      salary_range_to: j.salary_max ? String(Math.round(Number(j.salary_max))) : undefined,
      org_id: org.id,
      org_name: org.org_name,
      org_logo: org.logo || undefined,
      organization_type: org.org_type || undefined,
      use_different_company_name: !!j.on_behalf_name,
      custom_company_name: j.on_behalf_name ? text(j.on_behalf_name, 200) : undefined,
      external_id: externalId,
      external_url: applyUrl,
      allow_online_applications: false,
      how_to_apply: "Apply through the employer's careers page using the Apply link.",
      source: 'internal',
      status: desiredStatus,
      expires_at: expiresAt,
      tag_classification_source: 'ats_sync',
      tag_classification_status: 'needs_review',
    };
    if (desiredStatus === 'published' && !existing?.published_at) fields.published_at = new Date().toISOString();

    const saved = existing
      ? await svc.entities.Job.update(existing.id, fields)
      : await svc.entities.Job.create(fields);
    const jobId = saved?.id || existing?.id;

    // The credit gate runs as an entity automation. Give it a moment, then report
    // what actually happened so the ATS can tell the employer.
    let effective = desiredStatus;
    if (desiredStatus === 'published') {
      await sleep(2500);
      const after = await svc.entities.Job.get(jobId).catch(() => null);
      if (after) effective = after.status;
    }

    return Response.json({
      ok: true,
      gain_job_id: jobId,
      effective_status: effective,
      reason: desiredStatus === 'published' && effective === 'draft' ? 'no_credits' : undefined,
    });
  } catch (error) {
    console.error('gainPartnerJobs error', (error as Error)?.message);
    return Response.json({ ok: false, reason: 'internal_error' }, { status: 500 });
  }
}
