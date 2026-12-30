import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import * as cheerio from 'npm:cheerio';
import { buildOrgNameIndex, findOrCreateOrgByEmployerName } from '../../shared/jobOrgMatching.ts';
import { listAllRecords } from '../../shared/listAll.ts';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
        if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
        
        // Fetch the ATS page
        const response = await fetch('https://ats.rippling.com/democratic-national-committee/jobs');
        if (!response.ok) {
            throw new Error(`Failed to fetch ATS: ${response.statusText}`);
        }
        const html = await response.text();
        const $ = cheerio.load(html);
        
        console.log("HTML length:", html.length);
        
        // Get existing jobs to avoid duplicates
        const existingJobs = await base44.asServiceRole.entities.Job.filter({ source: "career_center" });
        const existingExternalIds = new Set(existingJobs.map(j => j.external_id));

        // Resolve the DNC employer org once so every spidered job links to it.
        const organizations = await listAllRecords(base44.asServiceRole.entities.Organization);
        const orgsByNormalizedName = buildOrgNameIndex(organizations);
        const dncEmployer = "Democratic National Committee";
        const { org: dncOrg } = await findOrCreateOrgByEmployerName(base44, dncEmployer, orgsByNormalizedName, 'https://www.democrats.org/');
        
        const jobsToInsert = [];
        const seen = new Set();
        
        $('a[href*="/jobs/"]').each((i, el) => {
            const linkHref = $(el).attr('href');
            if (!linkHref || !linkHref.includes('democratic-national-committee/jobs/')) return;
            
            const jobIdMatch = linkHref.match(/([a-f0-9-]{36})$/);
            if (!jobIdMatch) return;
            const jobId = jobIdMatch[1];
            
            if (seen.has(jobId)) return;
            seen.add(jobId);

            if (existingExternalIds.has(jobId)) return;

            const title = $(el).text().trim();
            if (!title || title === "View job") return;

            console.log("Found job:", title, "id:", jobId);

            // Try to find location/dept near this link
            let location = "Washington, DC";
            let department = "";
            
            const wrapper = $(el).closest('div').parent();
            const pTags = wrapper.find('p');
            
            if (pTags.length >= 2) {
                department = $(pTags[0]).text().trim();
                location = $(pTags[1]).text().trim();
            } else if (pTags.length === 1) {
                location = $(pTags[0]).text().trim();
            }

            jobsToInsert.push({
                title,
                org_name: dncEmployer,
                org_id: dncOrg?.id || undefined,
                org_match_method: dncOrg ? "exact_auto" : undefined,
                location_text: location,
                location_type: location.toLowerCase().includes("remote") ? "remote" : "on_site",
                employment_type: "full_time",
                external_url: linkHref.startsWith("http") ? linkHref : `https://ats.rippling.com${linkHref}`,
                source: "career_center",
                external_id: jobId,
                status: "published",
                published_at: new Date().toISOString(),
                description: `To read the full job description and apply, please click the application link below.\n\nDepartment: ${department}`
            });
        });
        
        console.log("Jobs to insert:", jobsToInsert.length);
        
        let addedCount = 0;
        if (jobsToInsert.length > 0) {
            await base44.asServiceRole.entities.Job.bulkCreate(jobsToInsert);
            addedCount = jobsToInsert.length;
        }
        
        return Response.json({ 
            success: true, 
            jobsAdded: addedCount,
            totalFound: jobsToInsert.length
        });
    } catch (error) {
        console.error("Error in job spider:", error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});