import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

// Batch-enriches bare employer stub orgs (created by the job-org backfill) into
// real profiles: tagline, about, website, location, socials, founding year,
// org_type, logo, cover image, categories, tags. Uses LLM + web search.
// Processes a limited batch per run (default 25) so it stays within time/credit
// bounds; re-run to progress through the remaining stubs. Skips orgs already
// enriched (those with an about section). Admin-only.

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const limit = Math.min(Math.max(Number(body.limit) || 25, 1), 50);

    // Bare stubs created by the backfill: flagged is_beta, unverified, no about.
    const stubs = await base44.asServiceRole.entities.Organization.filter({
      is_beta: true,
      verification_status: 'unverified',
      $or: [
        { about: { $exists: false } },
        { about: null },
        { about: '' }
      ]
    }, '-created_date', limit);

    if (!stubs.length) {
      return Response.json({ success: true, enriched: 0, message: 'No bare stub orgs left to enrich.' });
    }

    let enriched = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const org of stubs) {
      try {
        const prompt = `Search the internet for the political/advocacy organization, consulting firm, campaign, or employer: "${org.org_name}".
        Extract information to build a directory profile.
        HARD RULE: report only facts you can read on a real page you actually found. Never infer, estimate or fill in a plausible value, and never carry a date or figure over from a related subject (a state, a parent body, an industry). If a field is not explicitly stated on a source, leave it empty.
        - Exact organization name (correct any minor spelling issues)
        - A short tagline (max 120 chars)
        - A detailed description (about section, 2-3 paragraphs)
        - Website URL
        - Primary location (City, State)
        - LinkedIn profile URL
        - Twitter/X profile URL
        - Organization type (pick one: political_consulting, tech_data_vendor, creative_media_vendor, legal_compliance_accounting, fundraising_vendor, field_organizing_vendor, training_coaching, nonprofit_advocacy, party_committee, pac_super_pac, voter_education_registration, labor_union, candidate_campaign, ballot_measure, coalition_table, academic_institute, other)
        - Logo image URL (find a high quality logo URL from their website, LinkedIn, or social media)
        - Cover image URL (find a high quality header/cover image from LinkedIn, Twitter, or Facebook)
        - Categories: 1-5 short directory descriptors relevant to this org (e.g. "Digital Advertising", "Field Organizing", "Fundraising")
        - Tags: 1-5 short keywords describing their work
        If you cannot find a specific piece of information, leave it empty or null.`;

        const response: any = await base44.asServiceRole.integrations.Core.InvokeLLM({
          prompt,
          add_context_from_internet: true,
          model: 'gemini_3_flash',
          response_json_schema: {
            type: 'object',
            properties: {
              org_name: { type: 'string' },
              tagline: { type: 'string' },
              about: { type: 'string' },
              website: { type: 'string' },
              primary_location: { type: 'string' },
              social_linkedin: { type: 'string' },
              social_twitter: { type: 'string' },
              org_type: { type: 'string' },
              logo_url: { type: 'string' },
              cover_image_url: { type: 'string' },
              categories: { type: 'array', items: { type: 'string' } },
              tags: { type: 'array', items: { type: 'string' } }
            },
            required: ['org_name']
          }
        });

        const update: any = {
          tagline: response.tagline || '',
          about: response.about || '',
          website: response.website || '',
          primary_location: response.primary_location || '',
          social_linkedin: response.social_linkedin || '',
          social_twitter: response.social_twitter || '',
          categories: Array.isArray(response.categories) ? response.categories : [],
          tags: Array.isArray(response.tags) ? response.tags : [],
          verification_source: 'manual'
        };
        if (response.org_type) update.org_type = response.org_type;
        if (response.logo_url) update.logo = response.logo_url;
        if (response.cover_image_url) update.cover_image = response.cover_image_url;

        await base44.asServiceRole.entities.Organization.update(org.id, update);
        enriched++;
      } catch (err) {
        failed++;
        errors.push(`${org.org_name}: ${(err as Error).message}`);
      }
    }

    return Response.json({
      success: true,
      scanned: stubs.length,
      enriched,
      failed,
      errors: errors.slice(0, 10)
    });
  } catch (error) {
    console.error('enrichJobEmployerOrgs failed:', error);
    return Response.json({ error: (error as Error).message || 'Unexpected error' }, { status: 500 });
  }
});