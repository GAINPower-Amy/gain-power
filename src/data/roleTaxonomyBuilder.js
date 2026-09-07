// GAIN Power Career & Employer Taxonomy 2026.2 — canonical role vocabulary.
// Source of truth for the Career Explorer. Governed in the Airtable taxonomy base;
// this module mirrors it as versioned code. Slug pattern: role-{world}-{dept}-{role}.
// Department → job function/world mapping lives in FN below (Tag Set 2026.2, 27 functions).

export const TAXONOMY_VERSION = "2026.2";

const slugify = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// [job_function, world_slug] per department slug
const FN = {
  "dept-campaign-campaign-leadership-and-management": ["Campaign & Organization Leadership", "world-the-campaign-trail"],
  "dept-movement-executive-leadership": ["Campaign & Organization Leadership", "world-the-movement"],
  "dept-firm-firm-leadership-and-general-track": ["Campaign & Organization Leadership", "world-firms-and-agencies"],
  "dept-government-office-leadership-and-management": ["Campaign & Organization Leadership", "world-government-and-official-offices"],
  "dept-campaign-field-and-organizing": ["Field & Organizing", "world-the-campaign-trail"],
  "dept-movement-organizing-and-field": ["Field & Organizing", "world-the-movement"],
  "dept-campaign-finance-and-fundraising": ["Fundraising & Development", "world-the-campaign-trail"],
  "dept-movement-development-and-fundraising": ["Fundraising & Development", "world-the-movement"],
  "dept-campaign-communications-and-press": ["Communications & Press", "world-the-campaign-trail"],
  "dept-government-communications-and-press": ["Communications & Press", "world-government-and-official-offices"],
  "dept-movement-communications-and-digital": ["Communications & Press", "world-the-movement"],
  "dept-campaign-digital-and-content": ["Digital & Social Media", "world-the-campaign-trail"],
  "dept-campaign-paid-media-and-creative-in-house": ["Content Creation & Production", "world-the-campaign-trail"],
  "dept-campaign-data-and-analytics": ["Data & Analytics", "world-the-campaign-trail"],
  "dept-movement-data-and-technology": ["Data & Analytics", "world-the-movement"],
  "dept-campaign-research": ["Research", "world-the-campaign-trail"],
  "dept-movement-research-and-strategic-research": ["Research", "world-the-movement"],
  "dept-movement-academic-and-research-roles": ["Research", "world-the-movement"],
  "dept-government-legislative-and-policy": ["Policy & Legislative", "world-government-and-official-offices"],
  "dept-movement-government-affairs-and-policy-advocacy": ["Government Affairs & Lobbying", "world-the-movement"],
  "dept-government-constituent-services-and-district-operations": ["Constituent Services & District Ops", "world-government-and-official-offices"],
  "dept-campaign-operations-scheduling-and-advance": ["Scheduling, Advance & Executive Support", "world-the-campaign-trail"],
  "dept-government-operations-and-administration": ["Scheduling, Advance & Executive Support", "world-government-and-official-offices"],
  "dept-government-executive-office-functions": ["Policy & Legislative", "world-government-and-official-offices"],
  "dept-government-election-administration": ["Voter Protection & Election Administration", "world-government-and-official-offices"],
  "dept-government-political-appointee-roles": ["Policy & Legislative", "world-government-and-official-offices"],
  "dept-movement-operations-finance-and-hr": ["Operations, Finance & HR", "world-the-movement"],
  "dept-campaign-compliance-legal-and-voter-protection": ["Compliance & Legal", "world-the-campaign-trail"],
  "dept-movement-legal": ["Compliance & Legal", "world-the-movement"],
  "dept-campaign-political-and-coalitions": ["Political & Coalitions", "world-the-campaign-trail"],
  "dept-movement-political-and-electoral": ["Political & Coalitions", "world-the-movement"],
  "dept-movement-events-and-convening": ["Events & Convening", "world-the-movement"],
  "dept-movement-membership-and-supporter-engagement": ["Membership & Supporter Engagement", "world-the-movement"],
  "dept-movement-union-representation-and-member-services": ["Union Representation & Labor", "world-the-movement"],
  "dept-movement-grantmaking-philanthropy-and-donor-networks": ["Grantmaking & Philanthropy", "world-the-movement"],
  "dept-movement-media-and-journalism": ["Media & Journalism", "world-media-and-content"],
  "dept-movement-talent-recruiting-and-career-services": ["Training, Talent & Leadership Development", "world-the-movement"],
  "dept-movement-international-programs": ["International Programs", "world-the-movement"],
  "dept-movement-training-and-leadership-development": ["Training, Talent & Leadership Development", "world-the-movement"],
  "dept-movement-programs-and-campaigns": ["Programs & Issue Campaigns", "world-the-movement"],
  "dept-firm-client-services-and-account-management": ["Client Services & Account Management", "world-firms-and-agencies"],
  "dept-firm-business-development-and-sales": ["Business Development & Sales", "world-firms-and-agencies"],
  "dept-firm-strategy-and-specialist-roles": ["Client Services & Account Management", "world-firms-and-agencies"],
};

const TAX_LABEL = {
  campaign: "I — Campaign Staff",
  government: "II — Government & Official Office Staff",
  movement: "III — Movement, Advocacy & Civic Organizations",
  firm: "IV — Firm & Agency Staff",
};

// Departments with descriptions and their role lists, by taxonomy — mirrors Airtable 2026.2.
import SOURCE from "./roleTaxonomySource.json";

export function buildTaxonomy(source) {
  const departments = [];
  const roles = [];
  for (const [prefix, depts] of Object.entries(source)) {
    for (const d of depts) {
      const dslug = `dept-${prefix}-${slugify(d.name)}`;
      const [job_function, world] = FN[dslug] || ["", ""];
      departments.push({ slug: dslug, name: d.name, taxonomy: TAX_LABEL[prefix], description: d.desc || "", job_function, world });
      for (const r of d.roles) {
        roles.push({ slug: `role-${prefix}-${slugify(d.name)}-${slugify(r)}`, name: r, dept: dslug, taxonomy: TAX_LABEL[prefix], job_function, world });
      }
    }
  }
  return { version: TAXONOMY_VERSION, departments, roles };
}

export default SOURCE;
