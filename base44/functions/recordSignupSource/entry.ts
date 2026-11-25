import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { enforcePublicAccess } from '../../shared/abuseGuard.ts';
import { recordSignupSource, isFreshAccount } from '../../shared/signupAttribution.ts';

/**
 * Records where a new member account came from.
 *
 * Called by the browser right after an account is created, which is the only
 * moment the arrival source is still available (Google and SSO signups never
 * pass through a form). Two server-side rules keep it honest:
 *  - the account must actually exist and be minutes old, so this can never be
 *    used to attach a source to an existing member, and
 *  - the response is always the same, so it reveals nothing about who has an
 *    account.
 */
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);

    const guard = await enforcePublicAccess(base44, {
      req,
      requestType: "signup_source",
      maxRequests: 30,
      windowMs: 10 * 60 * 1000,
      restrictedMaxRequests: 5,
    });
    if (!guard.allowed) return Response.json({ ok: true }, { status: 200 });

    const body = await req.json().catch(() => ({} as any));
    const email = String(body?.email || '').trim().toLowerCase().slice(0, 254);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return Response.json({ ok: true });

    const users = await base44.asServiceRole.entities.User.filter({ email });
    const account = Array.isArray(users) ? users[0] : users?.items?.[0];
    if (!account || !isFreshAccount(account.created_date)) return Response.json({ ok: true });

    await recordSignupSource(base44, {
      email,
      signup_type: 'member_account',
      referrer_url: body?.referrer_url,
      utm_source: body?.utm_source,
      utm_medium: body?.utm_medium,
      utm_campaign: body?.utm_campaign,
      landing_path: body?.landing_path,
    });

    return Response.json({ ok: true });
  } catch {
    // Attribution is best-effort and must never surface an error to a new member.
    return Response.json({ ok: true });
  }
}