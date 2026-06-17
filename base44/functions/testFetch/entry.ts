import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
        if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
        const response = await fetch('https://careercenter.gainpower.org/distrib_pages/jobs.cfm?max=10&type=preferred');
        const text = await response.text();
        return Response.json({ success: true, text: text.substring(0, 1000) });
    } catch (e) {
        return Response.json({ error: e.message });
    }
});