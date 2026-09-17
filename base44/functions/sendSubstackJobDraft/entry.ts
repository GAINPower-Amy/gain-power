import { createClientFromRequest } from 'npm:@base44/sdk@0.8.30';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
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
        
        // Format the job listing cleanly so it pastes well into the Substack editor
        const htmlBody = `
            <div style="font-family: sans-serif; color: #333;">
                <p>A new job has been featured! Copy the block below into your Substack newsletter:</p>
                <hr style="border: none; border-top: 1px solid #ccc; margin: 20px 0;" />
                
                <h3 style="margin-bottom: 5px;">
                    <a href="${jobUrl}" style="color: #144fd9; text-decoration: none;">
                        ${data.title}
                    </a>
                </h3>
                <p style="margin-top: 0; font-size: 16px; font-weight: bold; color: #555;">
                    ${data.org_name}
                </p>
                
                <ul style="list-style-type: none; padding-left: 0; margin-bottom: 15px;">
                    <li style="margin-bottom: 5px;"><strong>📍 Location:</strong> ${data.location_text || 'Remote/Not Specified'}</li>
                    ${data.compensation_range ? `<li style="margin-bottom: 5px;"><strong>💰 Compensation:</strong> ${data.compensation_range}</li>` : ''}
                    ${data.employment_type ? `<li style="margin-bottom: 5px;"><strong>⏱️ Type:</strong> ${data.employment_type.replace('_', ' ')}</li>` : ''}
                </ul>
                
                <p style="line-height: 1.5; color: #444;">
                    ${data.description ? data.description.substring(0, 250) + '...' : 'Click the link to view the full job description and apply.'}
                </p>
                
                <p>
                    <a href="${jobUrl}" style="display: inline-block; padding: 10px 20px; background-color: #12ccf7; color: #000; font-weight: bold; text-decoration: none; border-radius: 5px;">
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