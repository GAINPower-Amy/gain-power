import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Imports a member's profile fields from their LinkedIn URL using web-grounded LLM.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const linkedin_url = String(body?.linkedin_url || '').trim();
    if (!linkedin_url || !/^https?:\/\//.test(linkedin_url)) {
      return Response.json({ error: 'A valid LinkedIn URL is required' }, { status: 400 });
    }

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Extract information from this LinkedIn profile URL: ${linkedin_url}. Return the data to populate a user profile.`,
      add_context_from_internet: true,
      model: 'gemini_3_1_pro',
      response_json_schema: {
        type: 'object',
        properties: {
          full_name: { type: 'string' },
          current_title: { type: 'string' },
          current_employer: { type: 'string' },
          location: { type: 'string' },
          bio: { type: 'string', description: 'A professional summary or bio' },
          skillsInput: { type: 'string', description: 'Comma separated list of skills' },
          experience_level: { type: 'string', enum: ['entry', 'mid', 'senior', 'director', 'executive'] },
        },
      },
    });

    return Response.json({ data: result });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}