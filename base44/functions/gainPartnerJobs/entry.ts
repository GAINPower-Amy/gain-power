import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

// Server-to-server job sync from the GAIN Power ATS (TalentFlow).
// Mirrors an ATS job onto the public job board as an 'internal' job.
//
// Entitlement: publishing requires the org's `job_posting` module (Organization.modules).
// No credits are consumed. Approved jobs carry a server-only `module_gated_at` marker so
// enforceJobPublishCredit leaves them alone. Closing/drafting is always allowed.
//
// Lifespan: every listing hard-stops 30 days after it is created or explicitly renewed.
// Nothing extends it silently; only a request with `renew: true` restarts the clock.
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

    // Optional display org: an affiliated employer's own GAIN Power page. Authentication
    // and entitlement always stay with the posting org checked above; the display org only
    // decides whose page the listing appears on. Ignored if it is missing or not active.
    let displayOrg = org;
    const displayOrgId = text(body.display_org_id, 120);
    if (displayOrgId && displayOrgId !== org.id) {
      const d = await svc.entities.Organization.get(displayOrgId).catch(() => null);
      if (d && !['archived', 'removed'].includes(d.listing_status) && d.organization_status !== 'closed') displayOrg = d;
    }

    const applyUrl = validApplyUrl(j.apply_url);
    const title = text(j.title, 200);
    if (!applyUrl || !title) return Response.json({ ok: false, reason: 'invalid_job' }, { status: 400 });

    let desiredStatus = STATUS[String(j.status)] || 'draft';
    const externalId = `ats:${atsJobId}`;

    const existing = (await svc.entities.Job.filter({ external_id: externalId }, null, 2))[0];
    if (existing && ((existing.org_id !== orgId && existing.org_id !== displayOrg.id) || existing.source !== 'internal')) {
      return Response.json({ ok: false, reason: 'job_conflict' });
    }

    // Entitlement gate. Closing or drafting is always allowed so an employer can always
    // take a job down, even after losing the module.
    const modules: string[] = Array.isArray(org.modules) ? org.modules : [];
    if (desiredStatus === 'published' && !modules.includes('job_posting')) {
      return Response.json({ ok: false, reason: 'not_entitled' });
    }

    // Hard 30-day stop with manual renewal. Only the clock lapses a listing; an employer
    // closing and reopening inside the window is fine.
    const HARD_STOP_MS = 30 * 86400000;
    const now = Date.now();
    const renew = body.renew === true;
    const lapsed = !!existing && !!existing.expires_at && new Date(existing.expires_at).getTime() <= now;
    let needsRenewal = false;
    if (desiredStatus === 'published' && lapsed && !renew) {
      desiredStatus = 'expired';
      needsRenewal = true;
    }

    const windowEnd = now + HARD_STOP_MS;
    const closing = j.closing_date ? new Date(String(j.closing_date)) : null;
    let expiresAt: string | undefined;
    if (!existing || renew) {
      const closeOk = closing && !isNaN(closing.getTime()) && closing.getTime() > now && closing.getTime() < windowEnd;
      expiresAt = closeOk ? closing!.toISOString() : new Date(windowEnd).toISOString();
    }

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
      org_id: displayOrg.id,
      org_name: displayOrg.org_name,
      org_logo: displayOrg.logo || undefined,
      organization_type: displayOrg.org_type || undefined,
      use_different_company_name: displayOrg === org && !!j.on_behalf_name,
      custom_company_name: displayOrg === org && j.on_behalf_name ? text(j.on_behalf_name, 200) : undefined,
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
    if (desiredStatus === 'published') fields.module_gated_at = new Date().toISOString();
    else if (existing?.module_gated_at) fields.module_gated_at = null;

    const saved = existing
      ? await svc.entities.Job.update(existing.id, fields)
      : await svc.entities.Job.create(fields);
    const jobId = saved?.id || existing?.id;

    return Response.json({
      ok: true,
      gain_job_id: jobId,
      effective_status: desiredStatus,
      expires_at: saved?.expires_at || expiresAt || existing?.expires_at || null,
      reason: needsRenewal ? 'needs_renewal' : undefined,
    });
  } catch (error) {
    console.error('gainPartnerJobs error', (error as Error)?.message);
    return Response.json({ ok: false, reason: 'internal_error' }, { status: 500 });
  }
}
