import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        const { name, email, message, videoUrl, videoFileUrl } = await req.json();
        const adminEmail = Deno.env.get("ADMIN_EMAIL");

        if (!adminEmail) {
            throw new Error("Admin email not configured.");
        }

        const body = `
New Contact Form Submission:

Name: ${name}
Email: ${email}

Message:
${message}

---
Video Attachments:
Embed/Link: ${videoUrl || 'None provided'}
Uploaded/Recorded Video: ${videoFileUrl || 'None provided'}
        `;

        await base44.asServiceRole.integrations.Core.SendEmail({
            to: adminEmail,
            subject: `New Contact Form Submission from ${name}`,
            body: body,
            from_name: "GAINPower Contact Form"
        });

        return Response.json({ success: true });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});