import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { callerOwnsPrivateFile, isPrivateUri } from '../../shared/fileOwnership.ts';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }
        
        const payload = await req.json();
        const { file_uri, goals = [], interests = [] } = payload;
        
        if (!file_uri || !isPrivateUri(file_uri)) {
            return Response.json({ error: 'A private resume file is required' }, { status: 400 });
        }

        // Authorize via the ownership ledger, not the user-writable resume_url.
        const owns = await callerOwnsPrivateFile(base44, user, file_uri);
        if (!owns) {
            return Response.json({ error: 'You may only analyze a resume you uploaded' }, { status: 403 });
        }

        const { signed_url } = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({
            file_uri,
            expires_in: 600
        });
        
        const prompt = `You are an expert career coach and resume reviewer.
The user has provided their resume as a file attachment.
The user's career goals are: ${goals.length ? goals.join(", ") : "Not specified"}.
The user's career interests (target fields/titles) are: ${interests.length ? interests.join(", ") : "Not specified"}.

Please analyze the provided resume against their career goals and interests.
Provide specific, actionable feedback on how they can tailor their resume to better align with these goals and interests.
Include strengths, areas for improvement, and specific wording or structural changes they could make to increase their chances of landing their target roles.
Format your response as markdown.`;

        const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
            prompt: prompt,
            model: "automatic",
            file_urls: [signed_url]
        });
        
        return Response.json({ feedback: res });
        
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});