import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// AI career coach: compares a candidate's member profile to a job's requirements.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const profile = body?.profile || {};
    const job = body?.job || {};
    if (!job?.title) return Response.json({ error: 'Job is required' }, { status: 400 });

    const profileText = `Title: ${profile.current_title || ''}, Bio: ${profile.bio || ''}, Skills: ${(profile.skills || []).join(', ')}, Experience: ${profile.experience_level || ''}`;
    const jobText = `Title: ${job.title}, Requirements: ${String(job.job_requirements || '').replace(/<[^>]*>?/gm, '')}`;

    const prompt = `You are an expert career coach. Compare the candidate's profile to the job requirements.
Candidate Profile: ${profileText}
Job Requirements: ${jobText}

Provide 3 brief, actionable suggestions on how the candidate can improve their profile or what to highlight in their application to better match this job. Keep it concise, friendly, and output as a markdown list.`;

    const text = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    return Response.json({ text });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}