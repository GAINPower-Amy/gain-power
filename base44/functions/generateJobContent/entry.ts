import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// AI job content generation (description + tag suggestions) for the job posting wizard.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const mode = String(body?.mode || 'description');
    const title = String(body?.title || '').trim();
    const employmentType = String(body?.employment_type || 'full_time');
    const jobFunction = String(body?.job_function || '');
    const organizationType = String(body?.organization_type || '');
    const description = String(body?.description || '').replace(/<[^>]*>?/gm, '');

    if (mode === 'description') {
      if (!title) return Response.json({ error: 'Title is required' }, { status: 400 });
      const prompt = `Write a compelling, professional job description for a ${employmentType.replace('_', ' ')} "${title}" role${jobFunction ? ` in ${jobFunction}` : ''}${organizationType ? ` at a ${organizationType}` : ''}.

Include:
- A brief role overview (2-3 sentences)
- Key responsibilities (4-5 bullet points)
- What success looks like (1-2 sentences)

Write in HTML format using <p>, <ul>, <li> tags. Keep it concise and inclusive. Do not include salary, requirements, or application instructions.`;
      const text = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
      return Response.json({ text });
    }

    if (mode === 'tags') {
      if (!title && !description) return Response.json({ error: 'Title or description is required' }, { status: 400 });
      const prompt = `Based on this job title: "${title}" and description: "${description}", suggest a comma-separated list of 5-8 relevant professional skills or tags. Only output the comma-separated list, nothing else.`;
      const text = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
      return Response.json({ text });
    }

    return Response.json({ error: 'Invalid mode' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}