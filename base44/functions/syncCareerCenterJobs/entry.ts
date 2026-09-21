import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

// Career Center → Job Board sync, rebuilt on the YM Careers Job Search API
// (replaces the old HTML-feed scraper that broke when the RSS/distrib feed changed).
// Pulls every live job on careercenter.gainpower.org (site 22759) with full details:
// salary, description, function, dates, canonical URLs. Dedupes by external_id.
// Also expires mirrored jobs that have passed off the live board.
// Safe to run repeatedly. Scheduled hourly by the "Sync Career Center Jobs" workflow; admins may also invoke it manually.

const SITE_ID = "22759";
const API_BASE = "https://api.careerwebsite.com/v1/gateway/job-search";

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

    // Canonical organizations are used only for deterministic exact normalized matches.
    // Probable/fuzzy matches are never auto-linked.
    const organizations = await base44.asServiceRole.entities.Organization.list('-created_date', 1000);
    const normalizeOrgName = (value: unknown) =>
      String(value || '')
        .toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
        .replace(/\s+/g, ' ');
    const orgsByNormalizedName = new Map<string, any[]>();
    for (const org of organizations) {
      const key = normalizeOrgName(org.org_name);
      if (!key) continue;
      if (!orgsByNormalizedName.has(key)) orgsByNormalizedName.set(key, []);
      orgsByNormalizedName.get(key)!.push(org);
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
        description: doc.description || `To read the full job description and apply, please visit: ${canonicalUrl}`,
      };

      const normalizedCompany = normalizeOrgName(company);
      const exactCandidates = orgsByNormalizedName.get(normalizedCompany) || [];
      const employerAccount = employerAccountByNormalizedName.get(normalizedCompany);

      if (company && exactCandidates.length === 1) {
        record.org_id = exactCandidates[0].id;
        record.org_match_method = "exact_auto";
      } else if (
        company &&
        employerAccount?.account_type === "direct_employer" &&
        employerAccount?.default_org_id
      ) {
        record.org_id = employerAccount.default_org_id;
        record.org_match_method = "admin_reviewed";
      }
      // Recruiter/confidential/unknown accounts are deliberately left unlinked for admin review.
      if (doc.expire_date) record.expires_at = doc.expire_date;
      if (fn) record.job_function = fn;
      const salLo = Number(String(doc.salary_low ?? "").replace(/[^0-9.]/g, ""));
      const salHi = Number(String(doc.salary_high ?? "").replace(/[^0-9.]/g, ""));
      if (salLo > 0) record.salary_range_from = String(salLo);
      if (salHi > 0) record.salary_range_to = String(salHi);
      const salType = Array.isArray(doc.salary_type) ? doc.salary_type[0] : doc.salary_type;
      if (salType) record.pay_type = /hour/i.test(salType) ? "hourly" : "yearly";

      jobsToInsert.push(record);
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
      message: `Synced ${addedCount} new jobs; expired ${expiredCount} no-longer-live jobs.`,
    });
  } catch (error) {
    console.error("Error in career center sync:", error);
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
});