import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { alertAdmins } from '../../shared/adminAlert.ts';
import { escapeHtml } from '../../shared/security.ts';
import { getClientIp } from '../../shared/abuseGuard.ts';

async function verifyTurnstile(token: string, ip: string) {
    const secret = Deno.env.get('TURNSTILE_SECRET_KEY');
    const siteKey = Deno.env.get('TURNSTILE_SITE_KEY');
    // Dormant until BOTH keys are configured, so the form can never lock itself out.
    if (!secret || !siteKey) return true;
    if (!token) return false;
    try {
        const body = new URLSearchParams({ secret, response: token });
        if (ip && ip !== 'unknown') body.set('remoteip', ip);
        const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
        const data = await res.json();
        return data?.success === true;
    } catch (_) {
        // Cloudflare unreachable: fail open so real people are not blocked.
        return true;
    }
}

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        const input = await req.json();
        const name = String(input?.name || '').trim().slice(0, 120);
        const email = String(input?.email || '').trim().toLowerCase().slice(0, 254);
        const message = String(input?.message || '').trim().slice(0, 5000);
        const videoUrl = String(input?.videoUrl || '').trim().slice(0, 2000);
        const videoFileUrl = String(input?.videoFileUrl || '').trim().slice(0, 2000);
        // Shared guard: the per-IP rate limit must not be keyed on client input.
        const ip = getClientIp(req);
        const adminEmail = Deno.env.get("ADMIN_EMAIL");

        if (!name || !email || !message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
            return Response.json({ error: 'Valid name, email, and message are required.', v: 2 }, { status: 400 });
        }
        for (const value of [videoUrl, videoFileUrl]) {
            if (value && !/^https:\/\//i.test(value)) {
                return Response.json({ error: 'Video links must use HTTPS.' }, { status: 400 });
            }
        }

        // Bot checks: hidden honeypot field, too-fast submission, Cloudflare Turnstile.
        const honeypot = String(input?.honeypot || '');
        const startedAt = Number(input?.started_at || 0);
        if (honeypot || (startedAt && Date.now() - startedAt < 3000)) {
            await base44.asServiceRole.entities.PublicRequestLog.create({ request_type: 'contact_form', ip_address: ip, identifier: 'bot_check', blocked: true });
            return Response.json({ success: true });
        }
        if (!(await verifyTurnstile(String(input?.turnstile_token || ''), ip))) {
            return Response.json({ error: 'Please complete the human check and try again.' }, { status: 400 });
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

        // This endpoint is publicly reachable, so the submission is attacker-controlled
        // data: escape every value before it lands in an HTML email to the admins.
        const body = `
New Contact Form Submission:

Name: ${escapeHtml(name)}
Email: ${escapeHtml(email)}

Message:
${escapeHtml(message)}

---
Video Attachments:
Embed/Link: ${escapeHtml(videoUrl || 'None provided')}
Uploaded/Recorded Video: ${escapeHtml(videoFileUrl || 'None provided')}
        `;

        await base44.asServiceRole.integrations.Core.SendEmail({
            to: adminEmail,
            subject: `New Contact Form Submission from ${name.replace(/[\r\n]+/g, ' ').slice(0, 120)}`,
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