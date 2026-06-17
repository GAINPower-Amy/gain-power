import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
        if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
        const urlsToTest = [
            'https://careercenter.gainpower.org/jobs/rss.cfm',
            'https://careercenter.gainpower.org/distrib_pages/rss.cfm',
            'https://careercenter.gainpower.org/rss/jobs.cfm',
            'https://careercenter.gainpower.org/jobs/?display=rss'
        ];
        
        const results = [];
        
        for (const url of urlsToTest) {
            try {
                const response = await fetch(url);
                results.push({ url, status: response.status, textPreview: (await response.text()).substring(0, 100) });
            } catch (e) {
                results.push({ url, error: e.message });
            }
        }
        
        return Response.json({ results });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});