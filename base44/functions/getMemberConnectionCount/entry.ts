import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { enforcePublicAccess } from '../../shared/abuseGuard.ts';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    // Served on the public profile page, so throttle per caller.
    const guard = await enforcePublicAccess(base44, {
      req, requestType: "member_connection_count", maxRequests: 300, windowMs: 10 * 60 * 1000,
      restrictedMaxRequests: 40, allowSearchCrawlers: true,
    });
    if (!guard.allowed) {
      return Response.json({ count: 0 }, { status: guard.status });
    }

    const { email } = await req.json().catch(() => ({}));
    const target = typeof email === "string" ? email.trim() : "";
    if (!target || target.length > 254 || !EMAIL_RE.test(target)) {
      return Response.json({ error: "A valid email is required" }, { status: 400 });
    }

    // Connection reads are limited to the viewer's own records, so a profile's total
    // has to be counted with the service role. Only the number leaves this function.
    const count = await base44.asServiceRole.entities.Connection.count({
      status: "accepted",
      $or: [{ requester_email: target }, { recipient_email: target }],
    });

    return Response.json({ count: typeof count === "number" ? count : 0 });
  } catch (error) {
    console.error("getMemberConnectionCount error:", error?.message || error);
    return Response.json({ error: "Unable to count connections" }, { status: 500 });
  }
}