import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        if (req.method === 'OPTIONS') {
             return new Response(null, { status: 200 });
        }
        
        const { form, honeypot } = await req.json();
        const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";

        // Honeypot check
        if (honeypot) {
            await base44.asServiceRole.entities.SpamLog.create({
                ip_address: ip,
                type: "honeypot",
                email: form.email
            });
            // Auto-reject silently
            return Response.json({ success: true, message: "Application received." });
        }

        // Rate limit check
        const recentApps = await base44.asServiceRole.entities.AccessApplication.filter({
            client_ip: ip
        });
        const last24h = recentApps.filter(a => new Date(a.created_date) > new Date(Date.now() - 24 * 60 * 60 * 1000));
        if (last24h.length >= 3) {
            await base44.asServiceRole.entities.SpamLog.create({
                ip_address: ip,
                type: "rate_limit",
                email: form.email
            });
            return Response.json({ success: true, message: "Application received." }); // Silent reject
        }

        // Duplicate check
        const existingMembers = await base44.asServiceRole.entities.MemberProfile.filter({ user_email: form.email });
        if (existingMembers.length > 0) {
            return Response.json({ success: false, duplicate: true, message: "This email is already associated with a member account." });
        }
        const existingApps = await base44.asServiceRole.entities.AccessApplication.filter({ email: form.email });
        if (existingApps.length > 0) {
            return Response.json({ success: false, duplicate: true, message: "An application for this email is already pending." });
        }

        if (form.linkedin_url) {
            const existingLinkedin = await base44.asServiceRole.entities.MemberProfile.filter({ linkedin_url: form.linkedin_url });
            if (existingLinkedin.length > 0) {
                return Response.json({ success: false, duplicate: true, message: "This LinkedIn URL is already associated with a member account." });
            }
            const existingLinkedinApps = await base44.asServiceRole.entities.AccessApplication.filter({ linkedin_url: form.linkedin_url });
            if (existingLinkedinApps.length > 0) {
                return Response.json({ success: false, duplicate: true, message: "An application with this LinkedIn URL is already pending." });
            }
        }

        let tier = "Standard";
        let bypass_code_used = "";
        let domain_triggered = "";
        let used_admin_access_code = false;

        // Resolve bypass / referral code first (a valid admin access code also skips the geo gate)
        if (form.referred_by) {
            const code = form.referred_by.trim().toUpperCase();
            const accessCodes = await base44.asServiceRole.entities.AccessCode.filter({ code, is_active: true });
            if (accessCodes.length > 0) {
                const ac = accessCodes[0];
                if (!ac.max_uses || ac.used_count < ac.max_uses) {
                    await base44.asServiceRole.entities.AccessCode.update(ac.id, { used_count: (ac.used_count || 0) + 1 });
                    tier = "Instant";
                    bypass_code_used = code;
                    used_admin_access_code = true;
                }
            } else {
                const referrers = await base44.asServiceRole.entities.MemberProfile.filter({ referral_code: code });
                if (referrers.length > 0) {
                    tier = "Instant";
                    bypass_code_used = code;
                }
            }
        }

        // Geo gate: restrict to the US and Rwanda, unless a valid admin access code was used
        const ALLOWED_COUNTRIES = ["US", "RW"];
        if (!used_admin_access_code && ip && ip !== "unknown") {
            try {
                const geoRes = await fetch(`https://ipwho.is/${ip}`);
                const geo = await geoRes.json();
                if (geo && geo.success !== false && geo.country_code && !ALLOWED_COUNTRIES.includes(geo.country_code)) {
                    return Response.json({ success: false, geo_blocked: true, message: "GAIN Power is currently only available in the United States." });
                }
            } catch {
                // geo lookup failed — fail open so legitimate users aren't blocked
            }
        }

        if (tier === "Standard") {
            const domain = form.email.split('@')[1]?.toLowerCase();
            if (domain) {
                const allowlist = await base44.asServiceRole.entities.DomainAllowlist.list();
                const allowedDomains = allowlist.map(a => a.domain.toLowerCase());
                if (allowedDomains.includes(domain) || domain.endsWith(".org")) {
                    tier = "Fast-track";
                    domain_triggered = domain;
                }
            }
        }

        const application = await base44.asServiceRole.entities.AccessApplication.create({
            ...form,
            status: "pending",
            tier,
            bypass_code_used,
            domain_triggered,
            client_ip: ip
        });

        return Response.json({ success: true, status: "pending", tier });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});