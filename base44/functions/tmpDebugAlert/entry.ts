import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
// TEMPORARY diagnostic. Removed right after use.
Deno.serve(async (req) => {
  const out: Record<string, unknown> = {};
  try {
    const base44 = createClientFromRequest(req);
    const svc = base44.asServiceRole.entities;
    try { const a = await svc.User.filter({ role: 'admin' }); out.admins = (a || []).length; } catch (e) { out.admins_err = (e as Error).message; }
    try {
      const n = await svc.Notification.create({ user_email: 'debug@invalid.test', type: 'admin_alert', title: 'debug', message: 'debug', link: '', description: 'debug', actor_name: 'debug' });
      out.created = n?.id;
      try { await svc.Notification.delete(n.id); out.deleted = true; } catch (e) { out.delete_err = (e as Error).message; }
    } catch (e) { out.create_err = (e as Error).message; }
    try { const p = await svc.Notification.filter({ type: 'admin_alert', description: 'x' }, '-created_date', 1); out.filter_ok = (p || []).length; } catch (e) { out.filter_err = (e as Error).message; }
  } catch (e) { out.fatal = (e as Error).message; }
  return Response.json(out);
});
