import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

// Read-only public job feed for GAIN Power board apps (e.g. Democracy.media).
//
// gainpower.app owns the one canonical job pool. A board app is a filtered view of it:
// it asks this endpoint for the jobs of the types it is allowed to show, and links
// applicants back to the hub. Nothing here writes data.
//
// Safety rules:
//  - requires the dedicated secret GAIN_BOARD_FEED_SECRET in the x-gain-board-secret
//    header; fails closed (503) if the secret is not configured
//  - each board app may only read the job types listed for it in BOARD_APPS below,
//    enforced server-side; the caller cannot widen it
//  - only published, unexpired jobs with a job_type are ever returned (needs_review jobs
//    have no job_type and therefore never appear on any board)
//  - returns public listing fields only. Never contact details, application recipients,
//    credit/billing markers or internal provenance fields
//  - honors anonymous_posting and custom company names

const HUB_ORIGIN = 'https://gainpower.org';
const MAX_JOBS = 200;

// Which job types each board app may read. Add a board by adding a line.
const BOARD_APPS: Record<string, { jobTypes: string[] }> = {
  democracy_media: { jobTypes: ['media_content'] },
};

function safeEqual(a: string, b: string) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function plainText(html: unknown, max: number) {
  return String(html ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function compensation(job: any) {
  if (job.compensation_range) return plainText(job.compensation_range, 120);
  const from = plainText(job.salary_range_from, 40);
  const to = plainText(job.salary_range_to, 40);
  if (from && to) return `${from} – ${to}`;
  return from || to || '';
}

export default async function (req: Request) {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });

    const expected = Deno.env.get('GAIN_BOARD_FEED_SECRET') || '';
    if (!expected) return Response.json({ error: 'Board feed not configured' }, { status: 503 });
    if (!safeEqual(req.headers.get('x-gain-board-secret') || '', expected)) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const appKey = String(body?.app_key ?? '').slice(0, 80);
    const board = BOARD_APPS[appKey];
    if (!board) return Response.json({ error: 'Unknown board app' }, { status: 403 });

    const svc = createClientFromRequest(req).asServiceRole;
    const rows = await svc.entities.Job.filter(
      { status: 'published', job_type: { $in: board.jobTypes } },
      '-published_at',
      MAX_JOBS,
    );

    const now = Date.now();
    const jobs = (rows || [])
      .filter((j: any) => !j.expires_at || new Date(j.expires_at).getTime() > now)
      .map((j: any) => {
        const anonymous = j.anonymous_posting === true;
        const customName = j.use_different_company_name === true && j.custom_company_name;
        return {
          id: j.id,
          title: plainText(j.title, 200),
          job_type: j.job_type,
          // Anonymous postings hide the employer entirely. A custom company name means the
          // listing is not the org's own page, so it carries no org link.
          org_id: anonymous || customName ? null : (j.org_id || null),
          org_name: anonymous ? null : plainText(customName ? j.custom_company_name : j.org_name, 160) || null,
          org_logo: anonymous ? null : (customName ? j.custom_logo : j.org_logo) || null,
          location_text: plainText(j.location_text, 160),
          location_type: j.location_type || null,
          employment_type: j.employment_type || null,
          compensation: compensation(j),
          excerpt: plainText(j.description, 320),
          published_at: j.published_at || j.created_date || null,
          expires_at: j.expires_at || null,
          url: `${HUB_ORIGIN}/JobDetail?id=${encodeURIComponent(j.id)}&ref=${encodeURIComponent(appKey)}`,
        };
      });

    return Response.json({ ok: true, count: jobs.length, jobs, generated_at: new Date().toISOString() });
  } catch (_error) {
    return Response.json({ error: 'Unable to load jobs' }, { status: 500 });
  }
}
