import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
    try {
        const response = await fetch('https://careercenter.gainpower.org/distrib_pages/jobs.cfm?max=10&type=preferred');
        const text = await response.text();
        return Response.json({ success: true, text: text.substring(0, 1000) });
    } catch (e) {
        return Response.json({ error: e.message });
    }
});