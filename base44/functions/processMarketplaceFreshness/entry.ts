import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { escapeHtml } from '../../shared/security.ts';

const MANAGER_ROLES = new Set(['primary_admin', 'owner', 'admin']);
const REMINDER_THRESHOLDS = [15, 30, 45, 60, 90, 120, 150, 165, 175];
const MS_PER_DAY = 24 * 60 * 60 * 1000;
const normalize = (value: unknown) => String(value || '').trim().toLowerCase();

const daysSince = (iso: string, now: Date) => Math.max(0, Math.floor((now.getTime() - new Date(iso).getTime()) / MS_PER_DAY));

export default async function(req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    const systemKey = null; // scheduled runs authenticate as an admin session
    const suppliedKey = req.headers.get('x-gain-system-key');
    let user: any = null;
    try { user = await base44.auth.me(); } catch (_) {}
    const isAdmin = user?.role === 'admin';
    const isSystem = !!systemKey && suppliedKey === systemKey;
    if (!isAdmin && !isSystem) return Response.json({ error: 'Forbidden' }, { status: 403 });

    const now = new Date();
    const nowIso = now.toISOString();
    const services = await base44.asServiceRole.entities.ProviderService.filter({ provider_type: 'organization', status: 'active' }, null, 5000);
    const marketplaceOrgIds = Array.from(new Set(services.map((s: any) => s.provider_org_id).filter(Boolean)));
    if (!marketplaceOrgIds.length) return Response.json({ success: true, initialized: 0, reminders_sent: 0, archived: 0 });

    const orgs = await base44.asServiceRole.entities.Organization.filter({ id: { $in: marketplaceOrgIds } }, null, 5000);
    let initialized = 0;
    let remindersSent = 0;
    let archived = 0;

    for (const org of orgs) {
      const isPublic = org.listing_status === 'public' || org.status === 'approved';
      const isManaged = org.claim_status === 'approved';
      const alreadyStaleArchived = !!org.marketplace_archived_for_staleness_at;
      if (!isManaged || (!isPublic && !alreadyStaleArchived)) continue;

      // Migration safety: start a new freshness clock rather than treating old database timestamps as provider confirmation.
      if (!org.marketplace_last_confirmed_at && !org.marketplace_last_updated_at && !org.marketplace_freshness_tracking_started_at && !alreadyStaleArchived) {
        await base44.asServiceRole.entities.Organization.update(org.id, {
          marketplace_freshness_tracking_started_at: nowIso,
          marketplace_freshness_last_reminder_day: 0,
        });
        initialized++;
        continue;
      }

      const freshnessIso = org.marketplace_last_confirmed_at || org.marketplace_last_updated_at || org.marketplace_freshness_tracking_started_at;
      if (!freshnessIso) continue;
      const age = daysSince(freshnessIso, now);

      if (age >= 180 && !alreadyStaleArchived) {
        await base44.asServiceRole.entities.Organization.update(org.id, {
          listing_status: 'archived',
          marketplace_archived_for_staleness_at: nowIso,
        });
        archived++;

        const memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: org.id }, null, 100);
        const managerEmails = Array.from(new Set(memberships
          .filter((m: any) => MANAGER_ROLES.has(m.org_role))
          .map((m: any) => normalize(m.user_email))
          .filter(Boolean)));
        for (const email of managerEmails) {
          try {
            await base44.asServiceRole.integrations.Core.SendEmail({
              to: email,
              subject: `${org.org_name}'s GAIN marketplace page was archived for staleness`,
              body: `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:620px;margin:0 auto;padding:24px;color:#171717"><h2>Your marketplace page is archived</h2><p><strong>${escapeHtml(org.org_name)}</strong>'s marketplace listing went 180 days without a manager update or confirmation, so it has been removed from marketplace discovery until it is reconfirmed.</p><p>The underlying GAIN organization record has not been deleted.</p><p><a href="https://gainpower.org/OrgDashboard" style="display:inline-block;background:#111;color:white;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:600">Review and restore page</a></p></div>`,
              from_name: 'GAIN Power',
            });
          } catch (_) {}
        }
        continue;
      }

      const dueThreshold = [...REMINDER_THRESHOLDS].reverse().find((threshold) => age >= threshold);
      if (!dueThreshold || dueThreshold <= Number(org.marketplace_freshness_last_reminder_day || 0)) continue;

      const memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: org.id }, null, 100);
      const managerEmails = Array.from(new Set(memberships
        .filter((m: any) => MANAGER_ROLES.has(m.org_role))
        .map((m: any) => normalize(m.user_email))
        .filter(Boolean)));
      if (!managerEmails.length) continue;

      const daysRemaining = 180 - age;
      const subject = daysRemaining <= 30
        ? `Action needed: confirm ${org.org_name}'s GAIN marketplace page`
        : `Is ${org.org_name}'s GAIN marketplace page still accurate?`;
      const body = `
        <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:620px;margin:0 auto;padding:24px;color:#171717">
          <h2 style="margin-bottom:12px">Please confirm your GAIN marketplace page</h2>
          <p>Hi,</p>
          <p><strong>${org.org_name}</strong>'s marketplace page has not been confirmed or updated in <strong>${age} days</strong>.</p>
          <p>Accurate, current information helps both providers and people looking for services. If everything is still correct, you do not need to edit anything — simply open your organization dashboard and click <strong>Everything is still accurate</strong>.</p>
          ${daysRemaining <= 30 ? `<p style="padding:12px 14px;background:#fff4e5;border-radius:10px"><strong>${daysRemaining} days remain</strong> before the marketplace listing is archived for staleness. Archiving the marketplace listing does not delete the GAIN organization record, and confirming the information restores it.</p>` : ''}
          <p><a href="https://gainpower.org/OrgDashboard" style="display:inline-block;background:#111;color:white;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:600">Review or confirm page</a></p>
          <p style="font-size:13px;color:#666;margin-top:28px">GAIN Power uses freshness confirmation to keep marketplace information useful. Freshness is not a quality score and does not affect the default relevance ranking.</p>
        </div>`;

      let sentForOrg = 0;
      for (const email of managerEmails) {
        try {
          await base44.asServiceRole.integrations.Core.SendEmail({ to: email, subject, body, from_name: 'GAIN Power' });
          remindersSent++;
          sentForOrg++;
        } catch (_) {}
      }
      if (sentForOrg > 0) {
        await base44.asServiceRole.entities.Organization.update(org.id, { marketplace_freshness_last_reminder_day: dueThreshold });
      }
    }

    return Response.json({ success: true, initialized, reminders_sent: remindersSent, archived });
  } catch (error: any) {
    return Response.json({ error: error?.message || 'Unable to process marketplace freshness' }, { status: 500 });
  }
}