import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { getClientIp } from '../../shared/abuseGuard.ts';

Deno.serve(async (req) => {
    try {
        if (req.method === 'OPTIONS') {
            return new Response(null, { status: 200 });
        }

        const { email, access_code } = await req.json();
        const base44 = createClientFromRequest(req);
        const normalizedEmail = String(email || '').trim().toLowerCase();
        // Shared guard: reads the trusted last forwarded hop, never the spoofable first.
        const ip = getClientIp(req);

        if (!normalizedEmail || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalizedEmail)) {
            return Response.json({ eligible: false, reason: "Registration is by approval only." });
        }

        const prior = await base44.asServiceRole.entities.PublicRequestLog.filter({
            request_type: 'registration_eligibility',
            ip_address: ip,
        });
        const recent = prior.filter((row) => new Date(row.created_date) > new Date(Date.now() - 60 * 60 * 1000));
        if (recent.length >= 20) {
            await base44.asServiceRole.entities.PublicRequestLog.create({
                request_type: 'registration_eligibility', ip_address: ip, identifier: '', blocked: true
            });
            return Response.json({ eligible: false, reason: "Registration is by approval only." });
        }
        await base44.asServiceRole.entities.PublicRequestLog.create({
            request_type: 'registration_eligibility', ip_address: ip, identifier: normalizedEmail.split('@')[1] || '', blocked: false
        });

        // Single uniform response for all ineligible paths so the endpoint
        // can't be used to enumerate approved members or brute-force codes.
        const NOT_ELIGIBLE = Response.json({ eligible: false, reason: "Registration is by approval only." });

        // 1) Admin has approved this email's access application
        const apps = await base44.asServiceRole.entities.AccessApplication.filter({ email: normalizedEmail });
        if (apps.some(a => a.status === "approved")) {
            return Response.json({ eligible: true, reason: "eligible" });
        }

        // 2) A valid admin-issued access code
        if (access_code) {
            const code = String(access_code).trim().toUpperCase().slice(0, 100);
            const codes = await base44.asServiceRole.entities.AccessCode.filter({ code, is_active: true });
            if (codes.length > 0) {
                const ac = codes[0];
                if (!ac.max_uses || ac.used_count < ac.max_uses) {
                    return Response.json({ eligible: true, reason: "eligible" });
                }
            }
        }

        return NOT_ELIGIBLE;
    } catch (error) {
        return Response.json({ eligible: false, reason: "Could not verify registration eligibility. Please try again." }, { status: 500 });
    }
});