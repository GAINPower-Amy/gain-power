import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        
        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }
        
        const payload = await req.json();
        const { file_uri, goals = [], interests = [] } = payload;
        
        if (!file_uri || !file_uri.startsWith("private/")) {
            return Response.json({ error: 'A private resume file is required' }, { status: 400 });
        }

        let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
        if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
        const identity = identities[0];
        if (!identity?.gain_id) return Response.json({ error: 'GAIN identity not initialized' }, { status: 409 });
        const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ gain_id: identity.gain_id });
        const profile = profiles[0];
        if (!profile || profile.resume_url !== file_uri) {
            return Response.json({ error: 'Resume is not attached to your member profile' }, { status: 403 });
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