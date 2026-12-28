import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { waitUntil } from 'base44:runtime';

// Counts one ad view or click per visitor per ad per day, and rate-limits each
// browser. Visitors are identified only by a random token the browser generates,
// which is stored here as a one-way hash: no IP address, browser string, email or
// account is read or kept.
const COUNTER_FIELD = { view: 'impressions', click: 'clicks' };
const TOKEN_PATTERN = /^[A-Za-z0-9-]{16,64}$/;
const HOURLY_LIMIT = 30;
const HOUR_MS = 60 * 60 * 1000;
const KEY_TTL_MS = 2 * 24 * 60 * 60 * 1000;

async function hash(value: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export default async function (req: Request): Promise<Response> {
  try {
    if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 });

    const body = await req.json().catch(() => ({}));
    const adId = typeof body.ad_id === 'string' ? body.ad_id.trim() : '';
    const event = typeof body.event === 'string' ? body.event.trim() : '';
    const visitorToken = typeof body.visitor_token === 'string' ? body.visitor_token.trim() : '';
    const counterField = COUNTER_FIELD[event];
    if (!adId || !counterField || !TOKEN_PATTERN.test(visitorToken)) {
      return Response.json({ error: 'ad_id, event and visitor_token are required' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);
    const db = base44.asServiceRole.entities;

    const ad = await db.Advertisement.get(adId).catch((error) => (error.status === 404 ? null : Promise.reject(error)));
    if (!ad) return Response.json({ error: 'Not found' }, { status: 404 });
    // Only an ad that is actually being served is counted.
    if (ad.status !== 'approved' || !ad.is_active) {
      return Response.json({ counted: false, reason: 'ad_not_live' });
    }

    const now = Date.now();
    const visitorHash = await hash(`gain-ad-v1|${visitorToken}`);
    const day = new Date(now).toISOString().slice(0, 10);
    const dedupeKey = await hash(`gain-ad-v1|${adId}|${event}|${visitorToken}|${day}`);

    const recent = await db.AdEventKey.filter({ visitor_hash: visitorHash }, '-created_date', HOURLY_LIMIT);
    const withinHour = recent.filter((row) => now - new Date(row.created_date).getTime() < HOUR_MS);
    if (withinHour.length >= HOURLY_LIMIT) {
      return Response.json({ counted: false, reason: 'rate_limited' }, { status: 429 });
    }

    const seen = await db.AdEventKey.filter({ dedupe_key: dedupeKey }, '-created_date', 1);
    if (seen.length > 0) return Response.json({ counted: false, reason: 'already_counted' });

    await db.AdEventKey.create({ dedupe_key: dedupeKey, visitor_hash: visitorHash, ad_id: adId, event });
    await db.Advertisement.updateMany({ id: adId }, { $inc: { [counterField]: 1 } });

    // Keys older than the dedupe window are useless; clear them off the response path.
    waitUntil(
      db.AdEventKey.deleteMany({ created_date: { $lt: new Date(now - KEY_TTL_MS).toISOString() } }).catch(() => {}),
    );

    return Response.json({ counted: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}