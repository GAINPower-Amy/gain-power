import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        // This is an admin/system function, ensure it's either an admin or an automated run
        const user = await base44.auth.me();
        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        const orgs = await base44.asServiceRole.entities.Organization.filter({ status: "approved" });
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear();
        let archivedCount = 0;

        for (const org of orgs) {
            // Check if it's a political campaign/ballot-measure committee and has an election date
            if (org.org_type === 'political' && (org.subtype === 'candidate_committee' || org.subtype === 'ballot_measure_committee') && org.election_date) {
                const electionDate = new Date(org.election_date);
                const electionYear = electionDate.getFullYear();
                
                // Archive if the current year is strictly after the election year (e.g. expires Dec 31st of election year)
                if (currentYear > electionYear) {
                    await base44.asServiceRole.entities.Organization.update(org.id, {
                        status: "archived"
                    });
                    archivedCount++;
                }
            }
        }

        return Response.json({ success: true, archivedCount });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});