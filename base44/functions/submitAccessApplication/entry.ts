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

        let status = "pending";
        let tier = "Standard";
        let bypass_code_used = "";
        let domain_triggered = "";

        // Tier 1: AccessCode or Referral
        let codeValid = false;
        if (form.referred_by) {
            const code = form.referred_by.trim().toUpperCase();
            // Check AccessCode
            const accessCodes = await base44.asServiceRole.entities.AccessCode.filter({ code, is_active: true });
            if (accessCodes.length > 0) {
                const ac = accessCodes[0];
                if (!ac.max_uses || ac.used_count < ac.max_uses) {
                    await base44.asServiceRole.entities.AccessCode.update(ac.id, { used_count: (ac.used_count || 0) + 1 });
                    codeValid = true;
                    bypass_code_used = code;
                }
            } else {
                // Check Referral
                const referrers = await base44.asServiceRole.entities.MemberProfile.filter({ referral_code: code });
                if (referrers.length > 0) {
                    codeValid = true;
                    bypass_code_used = code;
                }
            }
        }

        if (codeValid) {
            status = "approved";
            tier = "Instant";
        } else {
            // Tier 2: Email domain check
            const domain = form.email.split('@')[1]?.toLowerCase();
            if (domain) {
                const allowlist = await base44.asServiceRole.entities.DomainAllowlist.list();
                const allowedDomains = allowlist.map(a => a.domain.toLowerCase());
                if (allowedDomains.includes(domain) || domain.endsWith(".org")) {
                    status = "approved";
                    tier = "Fast-track";
                    domain_triggered = domain;
                }
            }
        }

        const application = await base44.asServiceRole.entities.AccessApplication.create({
            ...form,
            status,
            tier,
            bypass_code_used,
            domain_triggered,
            client_ip: ip
        });

        if (status === "approved") {
            // Create MemberProfile
            await base44.asServiceRole.entities.MemberProfile.create({
                user_email: form.email,
                full_name: form.full_name,
                phone_number: form.phone_number,
                current_role: form.current_role,
                current_employer: form.organization,
                democracy_involvement: form.democracy_involvement,
                screening_how_heard: form.how_heard,
                linkedin_url: form.linkedin_url,
                experience_level: form.experience_level,
                gain_looking_for: form.gain_looking_for,
                gain_offering: form.gain_offering,
                skills: form.skills_text ? form.skills_text.split(',').map(s => s.trim()).filter(Boolean) : [],
                status: "approved",
                crm_tags: tier === "Fast-track" ? ["domain-fast-track"] : []
            });

            // Welcome badge
            await base44.asServiceRole.entities.Badge.create({
                user_email: form.email,
                badge_name: "Welcome to the Movement",
                category: "community_contribution",
                description: "Joined GAIN Power network",
                earned_at: new Date().toISOString()
            });
        }

        return Response.json({ success: true, status, tier });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});