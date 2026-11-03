import { createClientFromRequest } from 'npm:@base44/sdk@0.8.30';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
import { escapeHtml } from '../../shared/security.ts';
Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
        const payload = await req.json();
        
        // Never trust caller-supplied job fields. Re-read the canonical Job record.
        const jobId = payload?.event?.entity_id || payload?.data?.id;
        if (!jobId) return Response.json({ message: "Missing job id." }, { status: 400 });
        const data = await base44.asServiceRole.entities.Job.get(jobId).catch(() => null);
        if (!data || !data.featured || data.status !== 'published') {
            return Response.json({ message: "Job is not an eligible featured published job, ignoring." });
        }

        const adminEmail = Deno.env.get("ADMIN_EMAIL");
        if (!adminEmail) {
            return Response.json({ error: "ADMIN_EMAIL not set" }, { status: 500 });
        }

        const jobUrl = `https://${req.headers.get("host") || "gainpower.org"}/job/${data.slug || data.id}`;
        // Employer-controlled content is escaped: this HTML lands in an admin inbox
        // from the platform's own sender, so raw markup would be trusted phishing.
        const safeTitle = escapeHtml(data.title);
        const safeOrg = escapeHtml(data.org_name);
        const safeLocation = escapeHtml(data.location_text || 'Remote/Not Specified');
        const safeComp = escapeHtml(data.compensation_range);
        const safeType = escapeHtml(String(data.employment_type || '').replace('_', ' '));
        const safeDescription = escapeHtml(String(data.description || '').substring(0, 250));
        const safeJobUrl = escapeHtml(jobUrl);
        
        // Format the job listing cleanly so it pastes well into the Substack editor
        const htmlBody = `
            <div style="font-family: sans-serif; color: #333;">
                <p>A new job has been featured! Copy the block below into your Substack newsletter:</p>
                <hr style="border: none; border-top: 1px solid #ccc; margin: 20px 0;" />
                
                <h3 style="margin-bottom: 5px;">
                    <a href="${safeJobUrl}" style="color: #144fd9; text-decoration: none;">
                        ${safeTitle}
                    </a>
                </h3>
                <p style="margin-top: 0; font-size: 16px; font-weight: bold; color: #555;">
                    ${safeOrg}
                </p>
                
                <ul style="list-style-type: none; padding-left: 0; margin-bottom: 15px;">
                    <li style="margin-bottom: 5px;"><strong>📍 Location:</strong> ${safeLocation}</li>
                    ${safeComp ? `<li style="margin-bottom: 5px;"><strong>💰 Compensation:</strong> ${safeComp}</li>` : ''}
                    ${safeType ? `<li style="margin-bottom: 5px;"><strong>⏱️ Type:</strong> ${safeType}</li>` : ''}
                </ul>
                
                <p style="line-height: 1.5; color: #444;">
                    ${safeDescription ? safeDescription + '...' : 'Click the link to view the full job description and apply.'}
                </p>
                
                <p>
                    <a href="${safeJobUrl}" style="display: inline-block; padding: 10px 20px; background-color: #12ccf7; color: #000; font-weight: bold; text-decoration: none; border-radius: 5px;">
                        View & Apply
                    </a>
                </p>
                
                <hr style="border: none; border-top: 1px solid #ccc; margin: 20px 0;" />
            </div>
        `;

        await base44.asServiceRole.integrations.Core.SendEmail({
            to: adminEmail,
            subject: `Substack Draft Ready: ${data.title} at ${data.org_name}`,
            body: htmlBody
        });

        return Response.json({ success: true, message: "Substack draft content emailed to admin." });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});