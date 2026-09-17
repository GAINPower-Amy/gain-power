import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        const systemKey = null; // scheduled runs authenticate as an admin session
        const suppliedKey = req.headers.get('x-gain-system-key');
        let user = null;
        try { user = await base44.auth.me(); } catch (e) {}
        const isAdmin = user?.role === 'admin';
        const isSystem = !!systemKey && suppliedKey === systemKey;
        if (!isAdmin && !isSystem) {
            return Response.json({ error: 'Forbidden' }, { status: 403 });
        }

        const jobs = await base44.asServiceRole.entities.Job.filter({ status: "published" });
        const currentDate = new Date();
        let expiredCount = 0;

        for (const job of jobs) {
            let shouldExpire = false;
            if (job.expires_at) {
                // Honor explicit expiry date set at publish time
                if (new Date(job.expires_at) < currentDate) shouldExpire = true;
            } else {
                // Fallback: hard-expire if older than 60 days from publish/creation
                const startDateStr = job.published_at || job.created_date;
                if (startDateStr) {
                    const daysDifference = (currentDate.getTime() - new Date(startDateStr).getTime()) / (1000 * 60 * 60 * 24);
                    if (daysDifference > 60) shouldExpire = true;
                }
            }
            if (shouldExpire) {
                await base44.asServiceRole.entities.Job.update(job.id, {
                    status: "expired"
                });
                expiredCount++;
            }
        }

        return Response.json({ success: true, expiredCount });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});