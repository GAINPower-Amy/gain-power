import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
// TEMPORARY cleanup helper. Removed right after use.
Deno.serve(async (req) => {
  const out: Record<string, unknown> = {};
  try {
    const base44 = createClientFromRequest(req);
    const svc = base44.asServiceRole.entities;
    const apps = await svc.AccessApplication.filter({ email: 'deploycheck@mailinator.com' });
    out.found = (apps || []).length;
    let deleted = 0;
    for (const a of apps || []) { await svc.AccessApplication.delete(a.id); deleted += 1; }
    out.deleted = deleted;
  } catch (e) { out.err = (e as Error).message; }
  return Response.json(out);
});
