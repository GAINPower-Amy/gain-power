import { createClientFromRequest } from 'npm:@base44/sdk@0.8.30';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();

        if (!user || user.role !== 'admin') {
            return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
        }

        const { query } = await req.json();

        if (!query) {
            return Response.json({ error: 'Search query is required' }, { status: 400 });
        }

        const prompt = `Search the internet for the political/advocacy organization or consulting firm: "${query}". 
        Extract the following information about them to build a directory profile:
        - Exact organization name
        - A short tagline (max 120 chars)
        - A detailed description (about section)
        - Website URL
        - Primary location (City, State)
        - LinkedIn profile URL
        - Twitter/X profile URL
        - Founding year
        - Organization type (guess from: political_consulting, nonprofit_advocacy, pac_super_pac, labor_union, candidate_campaign, ballot_measure, other)
        - Logo image URL (find a high quality logo URL from their website, LinkedIn, or social media pages)
        - Cover image URL (find a high quality header/cover image URL from their LinkedIn, Twitter, or Facebook page)
        
        If you cannot find a specific piece of information, leave it empty or null.`;

        const response = await base44.asServiceRole.integrations.Core.InvokeLLM({
            prompt: prompt,
            add_context_from_internet: true,
            model: "gemini_3_1_pro", // Need a model that supports web search for high quality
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
                    founding_year: { type: "string" },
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