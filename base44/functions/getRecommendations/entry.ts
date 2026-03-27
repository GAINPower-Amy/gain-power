import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);

  const user = await base44.auth.me();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  // Get member profile
  const profiles = await base44.entities.MemberProfile.filter({ user_email: user.email });
  const profile = profiles[0];

  if (!profile) return Response.json({ recommendations: [] });

  const now = new Date().toISOString();

  // Fetch jobs and upcoming events in parallel
  const [jobs, events] = await Promise.all([
    base44.entities.Job.filter({ status: 'active' }, '-created_date', 40),
    base44.entities.Event.filter({ status: 'published' }, 'start_datetime', 30),
  ]);

  const upcomingEvents = events.filter(e => e.start_datetime >= now);

  // Build context about the member
  const memberContext = [
    profile.current_title && `Current title: ${profile.current_title}`,
    profile.current_employer && `Employer: ${profile.current_employer}`,
    profile.skills?.length && `Skills: ${profile.skills.join(', ')}`,
    profile.here_to?.length && `Goals on GAIN: ${profile.here_to.join(', ')}`,
    profile.bio && `Bio: ${profile.bio.slice(0, 300)}`,
  ].filter(Boolean).join('\n');

  // Build candidate list for LLM
  const jobCandidates = jobs.slice(0, 25).map(j => ({
    id: j.id,
    type: 'job',
    title: j.title,
    org: j.org_name,
    location: j.location,
    description: (j.description || '').slice(0, 200),
    tags: j.tags?.join(', ') || '',
  }));

  const eventCandidates = upcomingEvents.slice(0, 15).map(e => ({
    id: e.id,
    type: 'event',
    title: e.title,
    org: e.org_name,
    date: e.start_datetime,
    description: (e.description || '').slice(0, 200),
  }));

  const allCandidates = [...jobCandidates, ...eventCandidates];

  if (allCandidates.length === 0) return Response.json({ recommendations: [] });

  const prompt = `You are a career advisor for pro-democracy political professionals on GAIN Power.

MEMBER PROFILE:
${memberContext}

AVAILABLE OPPORTUNITIES (jobs and events):
${JSON.stringify(allCandidates, null, 2)}

Select the TOP 5 most relevant opportunities for this member based on their skills, experience, title, and goals.
For each, write a SHORT (max 12 words) personalized reason why it's a good match — reference something specific from their profile.
Return only a JSON array. Each item: { "id": "...", "type": "job"|"event", "match_reason": "..." }
Order by best match first.`;

  const result = await base44.integrations.Core.InvokeLLM({
    prompt,
    response_json_schema: {
      type: 'object',
      properties: {
        recommendations: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              type: { type: 'string' },
              match_reason: { type: 'string' },
            },
            required: ['id', 'type', 'match_reason'],
          },
        },
      },
      required: ['recommendations'],
    },
  });

  const ranked = result?.recommendations || [];

  // Hydrate with full data
  const jobMap = Object.fromEntries(jobs.map(j => [j.id, j]));
  const eventMap = Object.fromEntries(events.map(e => [e.id, e]));

  const hydrated = ranked.map(r => {
    const source = r.type === 'job' ? jobMap[r.id] : eventMap[r.id];
    if (!source) return null;
    return { ...source, _type: r.type, _match_reason: r.match_reason };
  }).filter(Boolean);

  return Response.json({ recommendations: hydrated });
});