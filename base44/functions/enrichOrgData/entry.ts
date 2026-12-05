import { createClientFromRequest } from 'npm:@base44/sdk@0.8.30';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user) {
            return Response.json({ error: 'Authentication required' }, { status: 401 });
        }

        const { query, website, org_id } = await req.json();

        if (!query) {
            return Response.json({ error: 'Search query is required' }, { status: 400 });
        }

        // A GAIN admin may enrich any organization; an organization's own
        // managers may enrich theirs. Nobody else may run it.
        if (user.role !== 'admin') {
            const orgId = String(org_id || '').trim();
            if (!orgId) return Response.json({ error: 'Forbidden' }, { status: 403 });
            const memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId });
            const email = String(user.email || '').toLowerCase();
            const mine = memberships.find((m: any) =>
                (m.auth_user_ids || []).includes(user.id) ||
                String(m.user_email || '').toLowerCase() === email
            );
            if (!mine || !['primary_admin', 'owner', 'admin', 'editor'].includes(mine.org_role)) {
                return Response.json({ error: 'Forbidden' }, { status: 403 });
            }
        }

        const domain = (() => {
            try { return new URL(String(website)).hostname.replace(/^www\./i, '').toLowerCase(); } catch { return ''; }
        })();

        const fieldList = `- Exact organization name
        - A short tagline (max 120 chars)
        - A detailed description (about section)
        - Website URL
        - Primary location (City, State)
        - LinkedIn profile URL
        - Twitter/X profile URL
        - Organization type (pick one from: political_consulting, nonprofit_advocacy, pac_super_pac, labor_union, candidate_campaign, ballot_measure, other)
        - Logo image URL (find a high quality logo URL from their website, LinkedIn, or social media pages)
        - Cover image URL (find a high quality header/cover image URL from their LinkedIn, Twitter, or Facebook page)

        If you cannot find a specific piece of information, leave it empty or null.`;

        // With the organization's own website known, the profile is read from
        // that domain only, so a namesake company can never be mistaken for it.
        const prompt = domain
            ? `Read this organization's own website to build its directory profile: "${query}" — ${website} (domain ${domain}).
        HARD RULE: report only facts you can read on pages of ${domain} itself. Never substitute a different company that happens to share the name "${query}", never infer, estimate or fill in a plausible value, and never carry a date or figure over from a related subject. If ${domain} is not this organization's site, leave every field empty.
        ${fieldList}`
            : `Search the internet for the political/advocacy organization or consulting firm: "${query}".
        Extract the following information about them to build a directory profile.
        HARD RULE: report only facts you can read on a real page you actually found. Never infer, estimate or fill in a plausible value, and never carry a date or figure over from a related subject (a state, a parent body, an industry). If a field is not explicitly stated on a source, leave it empty.
        ${fieldList}`;

        const response = await base44.asServiceRole.integrations.Core.InvokeLLM({
            prompt: prompt,
            add_context_from_internet: true,
            model: "gemini_3_flash",
            response_json_schema: {
                type: "object",
                properties: {
                    org_name: { type: "string" },
                    tagline: { type: "string" },
                    about: { type: "string" },
                    website: { type: "string" },
                    primary_location: { type: "string" },
                    social_linkedin: { type: "string" },
                    social_twitter: { type: "string" },
                    org_type: { type: "string" },
                    logo_url: { type: "string" },
                    cover_image_url: { type: "string" }
                },
                required: ["org_name"]
            }
        });

        return Response.json({ data: response });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});