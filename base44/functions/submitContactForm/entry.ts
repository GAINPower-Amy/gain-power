import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { alertAdmins } from '../../shared/adminAlert.ts';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        const input = await req.json();
        const name = String(input?.name || '').trim().slice(0, 120);
        const email = String(input?.email || '').trim().toLowerCase().slice(0, 254);
        const message = String(input?.message || '').trim().slice(0, 5000);
        const videoUrl = String(input?.videoUrl || '').trim().slice(0, 2000);
        const videoFileUrl = String(input?.videoFileUrl || '').trim().slice(0, 2000);
        const ip = (req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown').split(',')[0].trim();
        const adminEmail = Deno.env.get("ADMIN_EMAIL");

        if (!name || !email || !message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
            return Response.json({ error: 'Valid name, email, and message are required.', v: 2 }, { status: 400 });
        }
        for (const value of [videoUrl, videoFileUrl]) {
            if (value && !/^https:\/\//i.test(value)) {
                return Response.json({ error: 'Video links must use HTTPS.' }, { status: 400 });
            }
        }

        const prior = await base44.asServiceRole.entities.PublicRequestLog.filter({ request_type: 'contact_form', ip_address: ip });
        const recent = prior.filter((row) => new Date(row.created_date) > new Date(Date.now() - 60 * 60 * 1000));
        if (recent.length >= 5) {
            await base44.asServiceRole.entities.PublicRequestLog.create({ request_type: 'contact_form', ip_address: ip, identifier: '', blocked: true });
            return Response.json({ success: true });
        }
        await base44.asServiceRole.entities.PublicRequestLog.create({ request_type: 'contact_form', ip_address: ip, identifier: email.split('@')[1] || '', blocked: false });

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

        await alertAdmins(base44, {
            kind: 'contact_form',
            title: `Contact form: ${name}`,
            body: `${email} — ${message.slice(0, 300)}`,
        });

        return Response.json({ success: true });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});