// Staff alert fan-out: in-app notification for every platform admin on gainpower.app
// PLUS a best-effort push to the GAINiverse CRM. Never throws; never blocks the caller.
// Staff-facing events only. Never member DMs, comments or other private content.
import { pushToCrm } from './crmPush.ts';

export interface AdminAlert {
  kind: string;
  title: string;
  body?: string;
  path?: string;          // in-app route for gainpower.app admins, e.g. "/AdminApplications"
  external_id?: string;   // dedupes webhook retries
  metadata?: Record<string, unknown>;
}

const APP_URL = 'https://gainpower.app';

export async function alertAdmins(base44: any, alert: AdminAlert): Promise<void> {
  try {
    const svc = base44.asServiceRole.entities;
    const dedupeKey = alert.external_id ? String(alert.external_id).slice(0, 200) : '';
    let alreadySent = false;
    if (dedupeKey) {
      try {
        const prior = await svc.Notification.filter({ type: 'admin_alert', description: dedupeKey }, '-created_date', 1);
        alreadySent = (prior || []).length > 0;
      } catch (_) { /* dedupe is best-effort */ }
    }
    if (!alreadySent) {
      try {
        const admins = await svc.User.filter({ role: 'admin' });
        const emails = [...new Set((admins || []).map((u: any) => String(u?.email || '').toLowerCase()).filter(Boolean))];
        for (const email of emails) {
          try {
            await svc.Notification.create({
              user_email: email,
              type: 'admin_alert',
              title: String(alert.title).slice(0, 200),
              message: String(alert.body || '').slice(0, 1000),
              link: alert.path || '',
              description: dedupeKey,
              actor_name: 'GAIN Power',
            });
          } catch (_) { /* keep going for the other admins */ }
        }
      } catch (e) {
        console.error('alertAdmins in-app failed:', (e as Error)?.message);
      }
    }
    await pushToCrm({
      kind: alert.kind,
      title: alert.title,
      body: alert.body,
      link_url: alert.path ? APP_URL + alert.path : undefined,
      external_id: alert.external_id,
      metadata: alert.metadata,
    });
  } catch (e) {
    console.error('alertAdmins failed:', (e as Error)?.message);
  }
}
