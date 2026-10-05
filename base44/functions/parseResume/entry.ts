import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { callerOwnsPrivateFile } from '../../shared/fileOwnership.ts';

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

        // Authorize via the ownership ledger, not a user-writable profile field.
        // resume_url is client-editable, so comparing it to file_uri is circular
        // (a user could point it at another member's private file). Only the
        // actual uploader (recorded by registerPrivateUpload / updateMyMemberProfile)
        // may have their resume extracted here.
        const owns = await callerOwnsPrivateFile(base44, user, file_uri);
        if (!owns) {
            return Response.json({ error: 'You may only parse a resume you uploaded' }, { status: 403 });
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