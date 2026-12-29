import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { enforcePublicAccess, PUBLIC_DATA_HEADERS } from '../../shared/abuseGuard.ts';
import { callerOwnsPrivateFile, isPrivateUri } from '../../shared/fileOwnership.ts';

// Takes bug reports and feedback from anyone, signed in or not. Staff fields
// (status, priority, owner, notes) are never read from the request.
const TYPES = new Set(['bug', 'suggestion', 'general']);
const reply = (body: Record<string, unknown>, status = 200) =>
  Response.json(body, { status, headers: { ...PUBLIC_DATA_HEADERS, 'Cache-Control': 'no-store' } });

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

// Keep a site path or a web address. Query strings are dropped because they can
// carry sign-in or reset tokens, and any other scheme is refused.
export function cleanPageUrl(value: unknown): string {
  const raw = text(value, 500);
  if (!raw) return '';
  if (/^\/(?![/\\])/.test(raw)) return raw.split(/[?#]/)[0];
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.origin + url.pathname : '';
  } catch {
    return '';
  }
}

export default async function (req: Request): Promise<Response> {
  if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    const signedIn = Boolean(user?.id && user?.email);

    const guard = await enforcePublicAccess(base44, {
      req,
      requestType: signedIn ? 'feedback_member' : 'feedback_visitor',
      maxRequests: signedIn ? 30 : 5,
      restrictedMaxRequests: 3,
      windowMs: 60 * 60 * 1000,
    });
    if (!guard.allowed) return reply({ error: 'Too many reports right now. Please try again later.' }, guard.status);

    const raw = await req.text();
    if (raw.length > 12000) return reply({ error: 'That report is too long. Please shorten it.' }, 413);
    let input: any = null;
    try { input = JSON.parse(raw); } catch { /* handled below */ }
    if (!input || typeof input !== 'object' || Array.isArray(input)) return reply({ error: 'Invalid request' }, 400);
    // Hidden field: people never see it, form-filling bots complete it.
    if (text(input.company, 100)) return reply({ error: 'Request unavailable' }, 400);

    const feedback_type = TYPES.has(input.feedback_type) ? input.feedback_type : '';
    const title = text(input.title, 200);
    const description = text(input.description, 5000);
    if (!feedback_type || !title || !description) return reply({ error: 'Add a short title and what happened.' }, 400);

    const user_email = signedIn ? user.email : text(input.email, 254).toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(user_email)) return reply({ error: 'Add an email so we can reply.' }, 400);

    // Only a private image this member uploaded can be attached.
    const screenshot_uri = signedIn ? text(input.screenshot_uri, 500) : '';
    if (screenshot_uri) {
      const isImage = /\.(png|jpe?g|webp|gif)$/i.test(screenshot_uri);
      if (!isPrivateUri(screenshot_uri) || !isImage || !(await callerOwnsPrivateFile(base44, user, screenshot_uri))) {
        return reply({ error: 'That screenshot could not be attached. Try a PNG or JPG.' }, 400);
      }
    }

    const svc = base44.asServiceRole.entities.SiteFeedback;
    const prior = await svc.filter({ user_email, title, description }, '-created_date', 1);
    if (prior.some((row: any) => Date.now() - new Date(row.created_date).getTime() < 24 * 60 * 60 * 1000)) {
      return reply({ success: true });
    }

    await svc.create({
      user_email,
      user_name: signedIn ? user.full_name || '' : text(input.name, 120),
      reporter_verified: signedIn,
      feedback_type,
      title,
      description,
      page_url: cleanPageUrl(input.page_url),
      device_info: text(input.device_info, 300),
      ...(screenshot_uri ? { screenshot_uri } : {}),
      site: 'gain_power',
      status: 'new',
      source: 'form',
    });
    return reply({ success: true });
  } catch (error) {
    console.error('submitFeedback failed:', (error as Error)?.message);
    return reply({ error: 'We could not save that. Please try again.' }, 503);
  }
}
