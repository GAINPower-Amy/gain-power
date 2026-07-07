import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        // Ensure this is an admin or an automated scheduled run
        const user = await base44.auth.me();
        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        const jobs = await base44.asServiceRole.entities.Job.filter({ status: "published" });
        const currentDate = new Date();
        let expiredCount = 0;

        for (const job of jobs) {
            // Determine the start date (published_at takes precedence, fallback to created_date)
            const startDateStr = job.published_at || job.created_date;
            if (!startDateStr) continue;

            const startDate = new Date(startDateStr);
            const daysDifference = (currentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);

            // Hard expire if older than 60 days
            if (daysDifference > 60) {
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