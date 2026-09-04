import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// AI interview coach for the Interview Simulator (answer feedback, question suggestions, ask-feedback).
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const mode = String(body?.mode || 'answer_feedback');
    const trackName = String(body?.trackName || 'Custom');
    const roleName = String(body?.roleName || 'Candidate');
    const question = String(body?.question || '').trim();
    const responseText = String(body?.responseText || '').trim();
    const askText = String(body?.askText || '').trim();

    let prompt = '';
    if (mode === 'answer_feedback') {
      if (!responseText) return Response.json({ error: 'Response text is required' }, { status: 400 });
      prompt = `You are an expert political campaign recruiter and AI career coach. The user is practicing for a "${roleName}" role in the "${trackName}" track.

The interview question is: "${question}"

The user's drafted response is:
"${responseText}"

Evaluate their response and provide constructive feedback. Use the following markdown structure:
### Overall Score: [X/10]
### 💪 Strengths
- [Highlight what they did well]
### 📈 Areas for Improvement
- [Suggest what could be improved or expanded upon]
### 💡 Insider Tip
- [Give a specific insider tip for answering this type of question for this specific role]

Keep your tone encouraging and professional.`;
    } else if (mode === 'generate_questions') {
      prompt = `You are an expert political campaign recruiter and AI career coach. The user is interviewing for a "${roleName}" role in the "${trackName}" track.

Generate 4-5 thoughtful, strategic questions that the candidate should ask the interviewer to stand out and gather important information about the role/organization. Include a brief sentence on WHY each question is good to ask. Use markdown format.`;
    } else if (mode === 'ask_feedback') {
      if (!askText) return Response.json({ error: 'Ask text is required' }, { status: 400 });
      prompt = `You are an expert political campaign recruiter and AI career coach. The user is interviewing for a "${roleName}" role in the "${trackName}" track.

The candidate plans to ask the interviewer these questions:
"${askText}"

Evaluate their questions and provide constructive feedback. Use the following markdown structure:
### Overall Score: [X/10]
### 💪 Strengths
- [Highlight which questions are strong and why]
### 📈 Areas for Improvement
- [Suggest improvements or rephrasing for any weak ones, point out red flags]
### 💡 Insider Tip
- [Give a specific tip on asking questions for this role]

Keep your tone encouraging and professional.`;
    } else {
      return Response.json({ error: 'Invalid mode' }, { status: 400 });
    }

    const text = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    return Response.json({ text });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}