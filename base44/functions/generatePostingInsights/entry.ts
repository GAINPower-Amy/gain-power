import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// AI recruiter insights for an organization's job postings + application counts.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const jobsSummary = String(body?.jobsSummary || 'No jobs posted yet.');
    const orgId = String(body?.orgId || '');

    // Verify the caller manages this org (so users can't run insights on orgs they don't own).
    if (orgId) {
      const memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId });
      const mine = memberships.filter(
        (m) =>
          (m.auth_user_ids || []).includes(user.id) || m.user_email === user.email
      );
      if (mine.length === 0 && user.role !== 'admin') {
        return Response.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    const prompt = `You are an expert recruiter. Given this data about an organization's current job postings and application counts:
${jobsSummary}

Provide a short, 3-bullet insight on optimal posting times, candidate engagement strategies, or how to write better job descriptions.`;

    const text = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    return Response.json({ text });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}