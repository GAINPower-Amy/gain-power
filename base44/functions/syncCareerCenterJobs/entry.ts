import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import * as cheerio from 'npm:cheerio';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        // TODO: Replace this placeholder URL with the dedicated XML/RSS feed URL provided by YM Careers support
        const FEED_URL = "https://careercenter.gainpower.org/rss/all.xml"; // Placeholder
        
        const response = await fetch(FEED_URL);
        if (!response.ok) {
            throw new Error(`Failed to fetch career center feed: ${response.statusText}`);
        }
        
        const xml = await response.text();
        const $ = cheerio.load(xml, { xmlMode: true });
        
        // Get existing career center jobs to avoid duplicates
        const existingJobs = await base44.asServiceRole.entities.Job.filter({ source: "career_center" });
        const existingExternalIds = new Set(existingJobs.map(j => j.external_id));
        
        const jobsToInsert = [];
        
        $('item').each((i, el) => {
            const title = $(el).find('title').text().trim();
            const link = $(el).find('link').text().trim();
            const description = $(el).find('description').text().trim();
            const pubDate = $(el).find('pubDate').text().trim();
            
            // Generate a unique ID from the link
            const externalIdMatch = link.match(/jobId=([^&]+)/i) || link.match(/\/([0-9]+)$/i);
            const externalId = externalIdMatch ? externalIdMatch[1] : link;
            
            if (existingExternalIds.has(externalId)) return;
            
            jobsToInsert.push({
                title,
                org_name: "GAIN Power Career Center",
                employment_type: "full_time",
                location_type: "on_site", // Default, could parse from description if available
                location_text: "Various",
                external_url: link,
                source: "career_center",
                external_id: externalId,
                status: "published",
                published_at: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
                description: description || `To read the full job description and apply, please visit: ${link}`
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