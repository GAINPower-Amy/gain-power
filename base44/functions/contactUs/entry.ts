import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const body = await req.json();
        const name = String(body?.name || '').trim().slice(0, 120);
        const email = String(body?.email || '').trim().toLowerCase().slice(0, 254);
        const message = String(body?.message || '').trim().slice(0, 5000);
        const ip = (req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown').split(',')[0].trim();

        if (!name || !email || !message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
            return Response.json({ error: 'Valid name, email, and message are required.' }, { status: 400 });
        }

        const prior = await base44.asServiceRole.entities.PublicRequestLog.filter({ request_type: 'contact_form', ip_address: ip });
        const recent = prior.filter((row) => new Date(row.created_date) > new Date(Date.now() - 60 * 60 * 1000));
        if (recent.length >= 5) {
            await base44.asServiceRole.entities.PublicRequestLog.create({ request_type: 'contact_form', ip_address: ip, identifier: '', blocked: true });
            return Response.json({ success: true });
        }
        await base44.asServiceRole.entities.PublicRequestLog.create({
            request_type: 'contact_form', ip_address: ip, identifier: email.split('@')[1] || '', blocked: false
        });

        const adminEmail = Deno.env.get("ADMIN_EMAIL");
        
        if (!adminEmail) {
            return Response.json({ error: 'Admin email not configured.' }, { status: 500 });
        }

        await base44.asServiceRole.integrations.Core.SendEmail({
            to: adminEmail,
            subject: `New Contact Form Message from ${name}`,
            body: `You have received a new message from your website contact form:\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
            from_name: name
        });

        return Response.json({ success: true });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});