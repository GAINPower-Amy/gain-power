import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        
        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }
        
        const payload = await req.json();
        const { file_uri } = payload;
        
        // UploadPrivateFile returns URIs like "private/..." or the legacy "mp/private/...". Both are private.
        if (!file_uri || !file_uri.includes('private/')) {
            return Response.json({ error: 'A private resume file is required' }, { status: 400 });
        }

        // Bind the private file to the authenticated member profile before signing it.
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
        
        const res = await base44.asServiceRole.integrations.Core.ExtractDataFromUploadedFile({
            file_url: signed_url,
            json_schema: {
                type: "object",
                properties: {
                    full_name: { type: "string" },
                    phone_number: { type: "string" },
                    location: { type: "string" },
                    current_title: { type: "string" },
                    current_employer: { type: "string" },
                    bio: { type: "string", description: "A brief professional summary based on the resume." },
                    skills: { type: "array", items: { type: "string" } },
                    experience_level: { type: "string", enum: ["entry", "mid", "senior", "director", "executive"] }
                }
            }
        });
        
        if (res.status === "error") {
            return Response.json({ error: res.details || "Failed to extract data" }, { status: 500 });
        }
        
        return Response.json({ data: res.output });
        
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});