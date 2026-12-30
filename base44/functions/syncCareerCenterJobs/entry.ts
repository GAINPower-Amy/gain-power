import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';
import { normalizeOrgName, buildOrgNameIndex, findOrCreateOrgByEmployerName } from '../../shared/jobOrgMatching.ts';
import { listAllRecords } from '../../shared/listAll.ts';

// Career Center → Job Board sync, rebuilt on the YM Careers Job Search API
// (replaces the old HTML-feed scraper that broke when the RSS/distrib feed changed).
// Pulls every live job on careercenter.gainpower.org (site 22759) with full details:
// salary, description, function, dates, canonical URLs. Dedupes by external_id.
// Also expires mirrored jobs that have passed off the live board.
// Safe to run repeatedly. Scheduled hourly by the "Sync Career Center Jobs" workflow; admins may also invoke it manually.

const SITE_ID = "22759";
const API_BASE = "https://api.careerwebsite.com/v1/gateway/job-search";

// Career Center postings often carry very large HTML bodies (inline styles, base64
// images), which the Job record rejects. Strip the heavy parts and cap the body so
// the write always succeeds, keeping a link to the full posting.
// Job records already store bodies up to ~17k characters, so 15k is a safe ceiling.
const DESCRIPTION_LIMIT = 15000;
function safeDescription(raw: any, canonicalUrl: string) {
  const fallback = `To read the full job description and apply, please visit: ${canonicalUrl}`;
  let html = String(raw || "").trim();
  if (!html) return fallback;
  html = html
    .replace(/<(script|style|iframe)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<img[^>]*>/gi, " ")
    .replace(/data:[^"'\s)]{200,}/gi, " ")
    .replace(/\s{3,}/g, " ")
    .trim();
  if (!html) return fallback;
  if (html.length > DESCRIPTION_LIMIT) {
    const cut = html.lastIndexOf(">", DESCRIPTION_LIMIT);
    html = html.slice(0, cut > 0 ? cut + 1 : DESCRIPTION_LIMIT);
    html += `<p><a href="${canonicalUrl}">Read the full job description and apply on the GAIN Power Career Center</a></p>`;
  }
  return html;
}

// Short employer-sector labels stored on Job.organization_type. Keep in step with
// EMPLOYER_SECTOR_LABELS in src/lib/jobPay.js and getOrganizationSector in
// src/lib/organizationTaxonomy.js. Returns "" when the sector cannot be told.
const EMPLOYER_SECTOR_LABELS: Record<string, string> = {
  political: "Political / Campaign",
  nonprofit: "Nonprofit / Advocacy",
  business: "Business / Consultant",
  media: "Media",
  government: "Government",
};
const SINGLE_SECTOR_TYPES: Record<string, string> = {
  nonprofit: "nonprofit", political: "political", company: "business",
  government_office: "government", government_agency: "government", election_authority: "government",
  legislative_body: "government", government_caucus: "government", court: "government", public_institution: "government",
  party_committee: "political", legislative_campaign_caucus: "political", candidate_campaign: "political",
  ballot_measure: "political", pac_super_pac: "political", electoral_organization: "political",
  nonprofit_advocacy: "nonprofit", labor_union: "nonprofit", foundation: "nonprofit", donor_network: "nonprofit",
  community_organization: "nonprofit", faith_organization: "nonprofit", professional_association: "nonprofit",
  ngo: "nonprofit", coalition_table: "nonprofit", voter_education_registration: "nonprofit",
  political_consulting: "business", freelancer: "business", tech_data_vendor: "business",
  creative_media_vendor: "business", legal_compliance_accounting: "business", fundraising_vendor: "business",
  field_organizing_vendor: "business", service_vendor: "business", other_business: "business",
  news_outlet: "media", broadcaster: "media", publisher: "media", independent_media: "media", creator_enterprise: "media",
};
function employerSectorLabel(org: any): string {
  if (!org) return "";
  const sector = EMPLOYER_SECTOR_LABELS[org.sector] ? org.sector : (SINGLE_SECTOR_TYPES[org.org_type] || "");
  return EMPLOYER_SECTOR_LABELS[sector] || "";
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    // The Career Center API credential lives in the app's secrets, never in source.
    const API_KEY = Deno.env.get('YM_CAREERS_API_KEY');
    if (!API_KEY) return Response.json({ error: 'YM_CAREERS_API_KEY is not configured' }, { status: 500 });

    // --- 1. Pull every live job (q=space returns the whole board, paginated) ---
    let start = 0;
    const rows = 100;
    let total: number | null = null;
    const docs: any[] = [];
    while (total === null || start < total) {
      const url = `${API_BASE}?site_id=${SITE_ID}&q=%20&rows=${rows}&start=${start}`;
      const resp = await fetch(url, { headers: { "X-API-KEY": API_KEY } });
      if (!resp.ok) throw new Error(`Career center API HTTP ${resp.status}`);
      const d = await resp.json();
      if (d.status !== "success") throw new Error(`Career center API: ${d.message || "unknown error"}`);
      const data = d.data || {};
      total = data.num_found || 0;
      const page = data.docs || [];
      docs.push(...page);
      if (page.length === 0) break;
      start += rows;
    }

    // --- 2. Existing mirrored jobs, by external_id ---
    const existingJobs = await base44.asServiceRole.entities.Job.filter({ source: "career_center" });
    const existingById = new Map(existingJobs.map((j: any) => [String(j.external_id), j]));
    const liveIds = new Set<string>();

    // Canonical organizations power employer → org linking. We find-or-create an
    // org for every employer name so each job's employer links to a real org page.
    const organizations = await listAllRecords(base44.asServiceRole.entities.Organization);
    const orgsByNormalizedName = buildOrgNameIndex(organizations);
    const orgLogoById = new Map<string, string>();
    const orgById = new Map<string, any>();
    for (const org of organizations) {
      if ((org as any).logo) orgLogoById.set((org as any).id, (org as any).logo);
      orgById.set((org as any).id, org);
    }

    const employerAccounts = await base44.asServiceRole.entities.CareerCenterEmployerAccount.list('-reviewed_at', 1000);
    const employerAccountByNormalizedName = new Map<string, any>();
    for (const account of employerAccounts) {
      if (account.account_name_normalized) {
        employerAccountByNormalizedName.set(account.account_name_normalized, account);
      }
    }

    // --- 3. Build new records with full detail ---
    const jobsToInsert: any[] = [];
    for (const doc of docs) {
      const externalId = String(doc.id || "").trim();
      if (!externalId) continue;
      liveIds.add(externalId);
      if (existingById.has(externalId)) continue;

      const position = (doc.position || "").trim();
      const company = (doc.company || "").trim();
      if (!position) continue;

      const loc = Array.isArray(doc.location) ? doc.location[0] : doc.location;
      const locText = (loc || "").trim();
      const locationType = /remote/i.test(locText) ? "remote" : /hybrid/i.test(locText) ? "hybrid" : "on_site";

      const fn = Array.isArray(doc.function) ? doc.function[0] : doc.function;
      const jobType = Array.isArray(doc.job_type) ? doc.job_type[0] : doc.job_type;
      const employmentType = /part/i.test(jobType || "") ? "part_time"
        : /intern/i.test(jobType || "") ? "intern"
        : /fellow/i.test(jobType || "") ? "fellowship"
        : /contract|temp/i.test(jobType || "") ? "contract"
        : "full_time";

      const canonicalUrl = `https://careercenter.gainpower.org/jobseeker/job/${externalId}/`;

      const record: any = {
        title: position,
        org_name: company || "GAIN Power Career Center",
        employment_type: employmentType,
        location_type: locationType,
        location_text: locText || "United States",
        external_url: doc.apply_url || doc.web_url || canonicalUrl,
        source: "career_center",
        external_id: externalId,
        status: "published",
        published_at: doc.posted_date || new Date().toISOString(),
        description: safeDescription(doc.description, canonicalUrl),
      };

      const normalizedCompany = normalizeOrgName(company);
      const employerAccount = employerAccountByNormalizedName.get(normalizedCompany);

      // Admin-curated direct-employer accounts take precedence.
      if (
        company &&
        employerAccount?.account_type === "direct_employer" &&
        employerAccount?.default_org_id
      ) {
        record.org_id = employerAccount.default_org_id;
        record.org_match_method = "admin_reviewed";
        const reviewedLogo = orgLogoById.get(employerAccount.default_org_id);
        if (reviewedLogo) record.org_logo = reviewedLogo;
      } else if (employerAccount?.account_type === "recruiter" || employerAccount?.account_type === "confidential") {
        // Recruiter and confidential postings don't say who the real employer is.
        // Leave them unlinked so the job's employer points back to its Career Center
        // posting; an admin can attach the real employer in Job → Org Matching.
      } else if (company) {
        // Otherwise find-or-create a canonical org for this employer name so
        // every job links to a real org profile page. Ambiguous (2+) matches
        // are left unlinked for admin review.
        // Only the employer's own posting URL can confirm the company; the
        // Career Center canonical link is never used as its domain.
        const { org, created } = await findOrCreateOrgByEmployerName(base44, company, orgsByNormalizedName, doc.apply_url || doc.web_url);
        if (org) {
          record.org_id = org.id;
          record.org_match_method = created ? "created_from_employer" : "exact_auto";
          if (org.logo) record.org_logo = org.logo;
        }
      }
      // Employer sector drives the job board's "Organization Type" filter.
      const employerType = employerSectorLabel(orgById.get(record.org_id));
      if (employerType) record.organization_type = employerType;
      if (doc.expire_date) record.expires_at = doc.expire_date;
      if (fn) record.job_function = fn;
      const salLo = Number(String(doc.salary_low ?? "").replace(/[^0-9.]/g, ""));
      const salHi = Number(String(doc.salary_high ?? "").replace(/[^0-9.]/g, ""));
      if (salLo > 0) record.salary_range_from = String(salLo);
      if (salHi > 0) record.salary_range_to = String(salHi);
      const salType = Array.isArray(doc.salary_type) ? doc.salary_type[0] : doc.salary_type;
      if (salType) record.pay_type = /hour/i.test(salType) ? "hourly" : "yearly";
      // The Career Center marks paid/premium postings with featured = true.
      if (doc.featured === true) record.featured = true;

      jobsToInsert.push(record);
    }

    // --- 3b. Keep the premium flag in step on jobs we already have ---
    // Existing jobs were skipped entirely, so a posting that becomes premium
    // (or stops being premium) on the Career Center never changed here.
    const featuredChanges: any[] = [];
    for (const doc of docs) {
      const existing = existingById.get(String(doc.id || "").trim());
      if (!existing) continue;
      const shouldFeature = doc.featured === true;
      if (!!(existing as any).featured !== shouldFeature) {
        featuredChanges.push({ id: (existing as any).id, featured: shouldFeature });
      }
    }
    if (featuredChanges.length > 0) {
      await base44.asServiceRole.entities.Job.bulkUpdate(featuredChanges);
    }

    let addedCount = 0;
    while (jobsToInsert.length > 0) {
      const batch = jobsToInsert.splice(0, 50);
      await base44.asServiceRole.entities.Job.bulkCreate(batch);
      addedCount += batch.length;
    }

    // --- 4. Expire mirrored jobs no longer live on the career center ---
    let expiredCount = 0;
    for (const [extId, job] of existingById) {
      if (!liveIds.has(extId) && (job as any).status === "published") {
        await base44.asServiceRole.entities.Job.update((job as any).id, { status: "expired" });
        expiredCount++;
      }
    }

    return Response.json({
      success: true,
      live_on_career_center: total || 0,
      added: addedCount,
      expired: expiredCount,
      featured_updated: featuredChanges.length,
      message: `Synced ${addedCount} new jobs; expired ${expiredCount} no-longer-live jobs; updated ${featuredChanges.length} premium flags.`,
    });
  } catch (error) {
    console.error("Error in career center sync:", error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
});