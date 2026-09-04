import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// AI writing assistant for GAIN Power profile/org copy (political copywriter persona).
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const label = String(body?.label || 'content');
    const notes = String(body?.notes || '').trim();
    const promptHint = String(body?.promptHint || '').trim();
    const context = body?.context && typeof body.context === 'object' ? body.context : {};
    const contextStr = Object.entries(context)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');

    const prompt = `You are a professional copywriter helping political/democracy organizations and professionals create compelling profiles for a networking platform called GAIN Power.

Write a ${label} for the following:
${contextStr}
${notes ? `\nAdditional notes from the user: ${notes}` : ''}
${promptHint ? `\nGuidance: ${promptHint}` : ''}

Requirements:
- Be authentic, professional, and compelling
- Use first person if it's a personal bio, third person if it's an org description
- Keep it concise and impactful
- Highlight impact and values
- Do NOT use generic filler phrases like "passionate about" or "dedicated to"
- Output only the final text, no preamble or explanation`;

    const text = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    return Response.json({ text });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}