import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        
        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }
        
        const payload = await req.json();
        const { file_url, goals = [], interests = [] } = payload;
        
        if (!file_url) {
            return Response.json({ error: 'file_url is required' }, { status: 400 });
        }
        
        const prompt = `You are an expert career coach and resume reviewer.
The user has provided their resume as a file attachment.
The user's career goals are: ${goals.length ? goals.join(", ") : "Not specified"}.
The user's career interests (target fields/titles) are: ${interests.length ? interests.join(", ") : "Not specified"}.

Please analyze the provided resume against their career goals and interests.
Provide specific, actionable feedback on how they can tailor their resume to better align with these goals and interests.
Include strengths, areas for improvement, and specific wording or structural changes they could make to increase their chances of landing their target roles.
Format your response as markdown.`;

        const res = await base44.integrations.Core.InvokeLLM({
            prompt: prompt,
            model: "automatic",
            file_urls: [file_url]
        });
        
        return Response.json({ feedback: res });
        
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});