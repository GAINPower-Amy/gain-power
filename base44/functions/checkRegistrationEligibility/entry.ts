import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
    try {
        if (req.method === 'OPTIONS') {
            return new Response(null, { status: 200 });
        }

        const { email, access_code } = await req.json();
        const base44 = createClientFromRequest(req);

        if (!email) {
            return Response.json({ eligible: false, reason: "Email is required." });
        }

        // 1) Admin has approved this email's access application
        const apps = await base44.asServiceRole.entities.AccessApplication.filter({ email });
        if (apps.some(a => a.status === "approved")) {
            return Response.json({ eligible: true, reason: "approved_application" });
        }

        // 2) A valid admin-issued access code
        if (access_code) {
            const code = access_code.trim().toUpperCase();
            const codes = await base44.asServiceRole.entities.AccessCode.filter({ code, is_active: true });
            if (codes.length > 0) {
                const ac = codes[0];
                if (!ac.max_uses || ac.used_count < ac.max_uses) {
                    return Response.json({ eligible: true, reason: "valid_access_code" });
                }
                return Response.json({ eligible: false, reason: "That access code has reached its usage limit." });
            }
        }

        return Response.json({ eligible: false, reason: "Registration is by approval only. Join the waitlist to request access." });
    } catch (error) {
        return Response.json({ eligible: false, reason: "Could not verify registration eligibility. Please try again." }, { status: 500 });
    }
});