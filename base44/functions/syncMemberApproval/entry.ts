import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { requireAdminAutomation } from '../../shared/automationAuth.ts';
import { syncProfileApproval, syncUserApproval } from '../../shared/memberApproval.ts';

// Keeps User.member_approved in step with MemberProfile.status. Runs from the
// "Sync Member Approval" workflow, and from Admin Members after an unban.
// The payload only says which record to look at; approval is recomputed from stored data.
export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const body = await req.json().catch(() => ({}));
    const { event, data, user_id } = body;
    const svc = base44.asServiceRole;

    if (user_id) {
      const user = await svc.entities.User.get(String(user_id)).catch(() => null);
      if (!user) return Response.json({ error: 'User not found' }, { status: 404 });
      return Response.json({ ok: true, results: [await syncUserApproval(svc, user)] });
    }

    const profileId = event?.entity_id || data?.id;
    if (!profileId) {
      console.warn("syncMemberApproval: no profile in payload", Object.keys(body));
      return Response.json({ ok: true, skipped: true });
    }
    // A deleted profile can no longer be loaded; its last data only says whose account to recheck.
    const profile = await svc.entities.MemberProfile.get(profileId).catch(() => null) || data;
    if (!profile) return Response.json({ ok: true, skipped: true });
    const results = await syncProfileApproval(svc, profile);
    console.log("syncMemberApproval", JSON.stringify({ profile_id: profileId, status: profile.status, results }));
    return Response.json({ ok: true, results });
  } catch (error) {
    console.error('syncMemberApproval error', (error as Error)?.message);
    return Response.json({ error: 'Unable to sync member approval' }, { status: 500 });
  }
}
