import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const body = await req.json();
        const { name, email, message } = body;

        if (!name || !email || !message) {
            return Response.json({ error: 'Name, email, and message are required.' }, { status: 400 });
        }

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