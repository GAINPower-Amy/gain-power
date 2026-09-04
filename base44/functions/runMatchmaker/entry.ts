import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// AI matchmaking engine: ranks orgs, jobs, and members against the user's profile.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const userContext = body?.userContext || {};
    const orgList = Array.isArray(body?.orgList) ? body.orgList : [];
    const jobList = Array.isArray(body?.jobList) ? body.jobList : [];
    const memberList = Array.isArray(body?.memberList) ? body.memberList : [];

    const prompt = `You are a career and vendor matchmaking engine for GAIN Power, a network of progressive political professionals.

USER PROFILE:
Name: ${userContext.name || ''}
Title: ${userContext.current_title || ''}
Employer: ${userContext.current_employer || ''}
Location: ${userContext.location || ''}
Skills: ${userContext.skills || 'Not specified'}
Bio: ${userContext.bio || 'No bio'}
Goals (here to): ${userContext.here_to || ''}

AVAILABLE ORGANIZATIONS (vendors/campaigns/nonprofits):
${JSON.stringify(orgList, null, 1)}

AVAILABLE JOB LISTINGS:
${JSON.stringify(jobList, null, 1)}

AVAILABLE MEMBERS (potential collaborators):
${JSON.stringify(memberList, null, 1)}

Your task: Analyze the user's skills, goals, and background and return the BEST matches.
Return EXACTLY this JSON structure:
{
  "top_orgs": [
    { "id": "<org id>", "reason": "<1-2 sentence explanation of why this is a great match>" }
  ],
  "top_jobs": [
    { "id": "<job id>", "reason": "<1-2 sentence explanation>" }
  ],
  "top_connections": [
    { "id": "<member id>", "reason": "<1-2 sentence explanation>" }
  ],
  "summary": "<2-3 sentence personalized summary of the user's profile strengths and what kinds of opportunities they should pursue>"
}

Rules:
- Return 4-6 top orgs, 4-6 top jobs, and 3-5 top connections
- Reasons must be specific to this user's skills and goals
- Only return IDs from the lists provided above
- No markdown, only valid JSON`;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: 'object',
        properties: {
          top_orgs: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, reason: { type: 'string' } } } },
          top_jobs: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, reason: { type: 'string' } } } },
          top_connections: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, reason: { type: 'string' } } } },
          summary: { type: 'string' },
        },
      },
    });

    return Response.json({ result });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}