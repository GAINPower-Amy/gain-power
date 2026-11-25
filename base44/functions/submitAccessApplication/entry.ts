import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { sanitizeWebUrl } from '../../shared/security.ts';
import { getClientIp } from '../../shared/abuseGuard.ts';
import { recordSignupSource } from '../../shared/signupAttribution.ts';

const DISPOSABLE_DOMAINS = new Set([
    'mailinator.com','guerrillamail.com','guerrillamail.net','guerrillamail.org','guerrillamail.biz','guerrillamail.de',
    'sharklasers.com','grr.la','10minutemail.com','10minutemail.net','tempmail.com','temp-mail.org','temp-mail.io',
    'throwawaymail.com','yopmail.com','yopmail.net','trashmail.com','trashmail.net','getnada.com','dispostable.com',
    'maildrop.cc','fakeinbox.com','mailnesia.com','mintemail.com','moakt.com','tempr.email','emailondeck.com',
    'spamgourmet.com','mohmal.com','burnermail.io','mailcatch.com','tempinbox.com','discard.email','getairmail.com',
]);

// Email aliases and relays. These forward to a real inbox, but they hide who the applicant
// is. GAIN Power is a vetted community: we respect an applicant's wish to keep their address
// private, and we ask them to respect our need to know who we are admitting.
const ALIAS_DOMAINS = new Set([
    // SimpleLogin / Proton Pass
    'simplelogin.com','simplelogin.io','simplelogin.co','slmail.me','passinbox.com',
    'passmail.net','passmail.com','passmail.to','passmail.club','passmail.online','passmail.cc','passmail.uk',
    // Addy.io (formerly AnonAddy)
    'addy.io','anonaddy.com','anonaddy.me',
    // Firefox Relay
    'mozmail.com','relay.firefox.com',
    // Apple Hide My Email
    'privaterelay.appleid.com',
    // DuckDuckGo Email Protection
    'duck.com',
]);

async function verifyTurnstile(token: string, ip: string) {
    const secret = Deno.env.get('TURNSTILE_SECRET_KEY');
    const siteKey = Deno.env.get('TURNSTILE_SITE_KEY');
    // Dormant until BOTH keys are configured, so the form can never lock itself out.
    if (!secret || !siteKey) return true;
    if (!token) return false;
    try {
        const body = new URLSearchParams({ secret, response: token });
        if (ip && ip !== 'unknown') body.set('remoteip', ip);
        const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
        const data = await res.json();
        return data?.success === true;
    } catch (_) {
        // Cloudflare unreachable: fail open so real people are not blocked.
        return true;
    }
}

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        
        if (req.method === 'OPTIONS') {
             return new Response(null, { status: 200 });
        }
        
        const { form: rawForm = {}, honeypot, started_at, turnstile_token } = await req.json();
        // Trusted hop from the shared guard, never the client-supplied first entry:
        // the 3-per-24h cap, SpamLog and the geo flag are all keyed on this value.
        const ip = getClientIp(req);

        const VALID_ROLES = ['consultant','freelancer_independent','party_staff','nonprofit_staff','advocacy_staff','union_staff','union_leadership','campaign_staff','government_staff','donor','activist_volunteer','trainer','student_aspiring','journalist_press','other'];
        const roles = Array.isArray(rawForm.roles)
            ? rawForm.roles.filter((r) => VALID_ROLES.includes(r)).slice(0, VALID_ROLES.length)
            : [];
        const work_states = Array.isArray(rawForm.work_states)
            ? rawForm.work_states.map((s) => String(s).trim().slice(0, 40)).filter(Boolean).slice(0, 56)
            : [];

        // Service-role boundary: accept only fields users are allowed to submit.
        const form = {
            full_name: String(rawForm.full_name || '').trim().slice(0, 160),
            first_name: String(rawForm.first_name || '').trim().slice(0, 80),
            last_name: String(rawForm.last_name || '').trim().slice(0, 80),
            email: String(rawForm.email || '').trim().toLowerCase().slice(0, 254),
            phone_number: String(rawForm.phone_number || '').trim().slice(0, 40),
            sms_opt_in: rawForm.sms_opt_in === true,
            current_role: String(rawForm.current_role || '').trim().slice(0, 200),
            organization: String(rawForm.organization || '').trim().slice(0, 200),
            state: String(rawForm.state || '').trim().slice(0, 80),
            democracy_involvement: String(rawForm.democracy_involvement || '').trim().slice(0, 3000),
            why_join: String(rawForm.why_join || '').trim().slice(0, 3000),
            how_heard: String(rawForm.how_heard || '').trim().slice(0, 500),
            // Arrival source, captured in the browser before the redirect to signup.
            utm_source: String(rawForm.utm_source || '').trim().slice(0, 200),
            utm_medium: String(rawForm.utm_medium || '').trim().slice(0, 200),
            utm_campaign: String(rawForm.utm_campaign || '').trim().slice(0, 200),
            // Both are rendered as clickable links in the admin review queue, so they
            // are stored only when they are real http(s) URLs.
            referrer_url: sanitizeWebUrl(rawForm.referrer_url, 500),
            referred_by: String(rawForm.referred_by || '').trim().slice(0, 100),
            linkedin_url: sanitizeWebUrl(rawForm.linkedin_url, 1000),
            gain_looking_for: String(rawForm.gain_looking_for || '').trim().slice(0, 2000),
            gain_offering: String(rawForm.gain_offering || '').trim().slice(0, 2000),
            experience_level: ['entry','mid','senior','director','executive'].includes(rawForm.experience_level) ? rawForm.experience_level : undefined,
            practitioner_status: ['full_time','aspiring','activist_volunteer'].includes(rawForm.practitioner_status) ? rawForm.practitioner_status : undefined,
            roles,
            geographic_scope: ['domestic_us','global_international','specific_states'].includes(rawForm.geographic_scope) ? rawForm.geographic_scope : undefined,
            work_states: rawForm.geographic_scope === 'specific_states' ? work_states : [],
            // Press path is derived from the role selection server-side, never trusted from the client directly.
            press_pass_requested: roles.includes('journalist_press'),
            press_credentials: roles.includes('journalist_press') ? String(rawForm.press_credentials || '').trim().slice(0, 2000) : '',
            skills_text: String(rawForm.skills_text || '').trim().slice(0, 3000),
            wants_beta_invite: rawForm.wants_beta_invite === true,
            agreed_to_nda: rawForm.agreed_to_nda === true,
            agreed_to_code_of_conduct: rawForm.agreed_to_code_of_conduct === true,
        };
        if (!form.full_name || !form.email || !form.phone_number || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) {
            return Response.json({ success: false, message: 'Required application information is missing or invalid.', v: 2 }, { status: 400 });
        }

        // The Non-Disclosure Agreement and the Code of Conduct are mandatory for every
        // applicant. The forms enforce this in the browser; it is re-checked here
        // because this endpoint can be called directly.
        if (form.agreed_to_nda !== true || form.agreed_to_code_of_conduct !== true) {
            return Response.json({ success: false, message: 'You must agree to the Non-Disclosure Agreement and the Code of Conduct to apply.' }, { status: 400 });
        }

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

        // Too-fast submission (bots): only enforced when the client reports a start time.
        const startedMs = Number(started_at);
        if (startedMs && Date.now() - startedMs < 2000) {
            await base44.asServiceRole.entities.SpamLog.create({ ip_address: ip, type: "too_fast", email: form.email });
            return Response.json({ success: true, message: "Application received." });
        }

        // Disposable email domains
        const emailDomain = form.email.split('@')[1] || '';
        if (DISPOSABLE_DOMAINS.has(emailDomain)) {
            await base44.asServiceRole.entities.SpamLog.create({ ip_address: ip, type: "disposable_email", email: form.email });
            // 200 so the applicant reads this message instead of a generic failure.
            return Response.json({ success: false, message: "Please use a lasting email address (not a temporary or disposable one) to apply." });
        }

        // Email aliases / relays. The address works, but it hides who the applicant is,
        // so we cannot confirm they belong to this community.
        if (ALIAS_DOMAINS.has(emailDomain)) {
            await base44.asServiceRole.entities.SpamLog.create({ ip_address: ip, type: "alias_email", email: form.email });
            // 200 so the applicant reads this message instead of a generic failure.
            return Response.json({
                success: false,
                alias_blocked: true,
                message: "GAIN Power is a vetted community. We respect your wish to keep your email private, and we ask you to respect our need to know who we are admitting. This address hides your identity, so we cannot confirm that you are part of this community. Please apply with an email address that identifies you.",
            });
        }

        // Cloudflare Turnstile (dormant until TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY are set)
        if (!(await verifyTurnstile(String(turnstile_token || ''), ip))) {
            await base44.asServiceRole.entities.SpamLog.create({ ip_address: ip, type: "turnstile_failed", email: form.email });
            return Response.json({ success: false, message: "Please complete the human check and try again." }, { status: 400 });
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
            return Response.json({ success: true, message: "If an application is needed for this address, we have received your request." });
        }
        const existingApps = await base44.asServiceRole.entities.AccessApplication.filter({ email: form.email });
        if (existingApps.length > 0) {
            return Response.json({ success: true, message: "If an application is needed for this address, we have received your request." });
        }

        if (form.linkedin_url) {
            const existingLinkedin = await base44.asServiceRole.entities.MemberProfile.filter({ linkedin_url: form.linkedin_url });
            if (existingLinkedin.length > 0) {
                return Response.json({ success: true, message: "If an application is needed, we have received your request." });
            }
            const existingLinkedinApps = await base44.asServiceRole.entities.AccessApplication.filter({ linkedin_url: form.linkedin_url });
            if (existingLinkedinApps.length > 0) {
                return Response.json({ success: true, message: "If an application is needed, we have received your request." });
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

        // Region check: an application from outside the standard regions is still
        // accepted, but arrives flagged for review — unless the applicant is a named
        // exception on the GeoAllowlist, or arrived with a valid access code.
        const STANDARD_REGIONS = ["US", "RW"];
        let geo_country = "";
        let geo_flagged = false;
        if (ip && ip !== "unknown") {
            try {
                const geoRes = await fetch(`https://ipwho.is/${ip}`);
                const geo = await geoRes.json();
                if (geo && geo.success !== false && geo.country_code) {
                    geo_country = String(geo.country_code).toUpperCase().slice(0, 2);
                    if (!STANDARD_REGIONS.includes(geo_country) && !used_admin_access_code) {
                        const allowlisted = await base44.asServiceRole.entities.GeoAllowlist.filter({ email: form.email, is_active: true });
                        geo_flagged = allowlisted.length === 0;
                    }
                }
            } catch {
                // geo lookup failed — leave the application unflagged rather than
                // flagging a legitimate applicant on a network error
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
            client_ip: ip,
            geo_country,
            geo_flagged
        });

        // Arrival source, recorded once per person so the signup roster can show it.
        try {
            await recordSignupSource(base44, {
                email: form.email,
                signup_type: 'waitlist',
                referrer_url: form.referrer_url,
                utm_source: form.utm_source,
                utm_medium: form.utm_medium,
                utm_campaign: form.utm_campaign,
                landing_path: rawForm.landing_path,
            });
        } catch {
            // Attribution must never fail an application.
        }

        return Response.json({ success: true, status: "pending", tier });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});