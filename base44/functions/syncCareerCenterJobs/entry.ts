import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import * as cheerio from 'npm:cheerio';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
        if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
        
        // TODO: Replace this placeholder URL with the dedicated XML/RSS feed URL provided by YM Careers support
        const FEED_URL = "https://careercenter.gainpower.org/distrib/jobs/html.cfm?code=c5LrZCGpvCM0FzxiupOTq8UOMXTDI9Gm";
        
        const response = await fetch(FEED_URL);
        if (!response.ok) {
            throw new Error(`Failed to fetch career center feed: ${response.statusText}`);
        }
        
        const html = await response.text();
        const $ = cheerio.load(html);
        
        // Get existing career center jobs to avoid duplicates
        const existingJobs = await base44.asServiceRole.entities.Job.filter({ source: "career_center" });
        const existingExternalIds = new Set(existingJobs.map(j => j.external_id));
        
        const jobsToInsert = [];
        
        $('.jt_job').each((i, el) => {
            const titleEl = $(el).find('.jt_job_position a');
            const title = titleEl.text().trim();
            const link = titleEl.attr('href')?.trim();
            
            const locationText = $(el).find('.jt_job_location').text().trim();
            const orgName = $(el).find('.jt_job_company').text().trim();
            
            if (!title || !link) return;
            
            // Extract a unique ID from the link (e.g. /84541481/)
            const externalIdMatch = link.match(/\/([0-9]+)\/?$/i);
            const externalId = externalIdMatch ? externalIdMatch[1] : link;
            
            if (existingExternalIds.has(externalId)) return;
            
            const locationType = locationText.toLowerCase().includes('remote') ? 'remote' : 'on_site';
            
            jobsToInsert.push({
                title,
                org_name: orgName || "GAIN Power Career Center",
                employment_type: "full_time",
                location_type: locationType,
                location_text: locationText || "Various",
                external_url: link,
                source: "career_center",
                external_id: externalId,
                status: "published",
                published_at: new Date().toISOString(),
                description: `To read the full job description and apply, please visit: ${link}`
            });
        });
        
        let addedCount = 0;
        if (jobsToInsert.length > 0) {
            await base44.asServiceRole.entities.Job.bulkCreate(jobsToInsert);
            addedCount = jobsToInsert.length;
        }
        
        return Response.json({ 
            success: true, 
            message: `Successfully synced ${addedCount} new jobs from the career center feed.`
        });
    } catch (error) {
        console.error("Error in career center sync:", error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});