import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { getClientIp } from '../../shared/abuseGuard.ts';

// Organization profile engagement is recorded here instead of from the page.
// OrgAnalyticsEvent accepts no client writes, so every view and click is counted
// through this one validated, deduplicated path.
const ALLOWED_EVENTS = ['view', 'website_click', 'donate_click', 'schedule_click', 'apply_click'];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const orgId = typeof body?.org_id === 'string' ? body.org_id : '';
    const eventType = ALLOWED_EVENTS.includes(body?.event_type) ? body.event_type : '';
    if (!orgId || !eventType) {
      return Response.json({ error: 'org_id and a supported event_type are required' }, { status: 400 });
    }

    // Only public organization pages count.
    const org = await base44.asServiceRole.entities.Organization.get(orgId).catch(() => null);
    if (!org || org.status !== 'approved') {
      return Response.json({ success: true, skipped: 'org_not_public' });
    }

    // Logged-out visitors still count as anonymous engagement.
    let userEmail = null;
    try {
      const user = await base44.auth.me();
      userEmail = user?.email || null;
    } catch {
      // not signed in
    }

    // One event per visitor per org action every five minutes, so a re-render or
    // double click cannot inflate the numbers.
    // Shared guard: the dedup window must not reset on a forged header value.
    const ip = getClientIp(req);
    const identifier = `${org.id}:${eventType}`;
    const recent = await base44.asServiceRole.entities.PublicRequestLog.filter({
      request_type: 'public_data',
      ip_address: ip,
    });
    const duplicate = recent.some(
      (row) => row.identifier === identifier && new Date(row.created_date) > new Date(Date.now() - 5 * 60 * 1000)
    );
    if (duplicate) return Response.json({ success: true, deduped: true });

    await base44.asServiceRole.entities.PublicRequestLog.create({
      request_type: 'public_data',
      ip_address: ip,
      identifier,
      blocked: false,
    });

    await base44.asServiceRole.entities.OrgAnalyticsEvent.create({
      org_id: org.id,
      event_type: eventType,
      user_email: userEmail,
    });

    return Response.json({ success: true, event_type: eventType });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}