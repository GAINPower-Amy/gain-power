// Job board type derivation.
//
// Every job has at most one job_type, which decides which GAIN Power boards list it.
// The type is INFERRED from the employer Organization's `sector` + `org_type`. Only clear
// cases get a type. Anything ambiguous or unknown returns needs_review and leaves
// job_type empty — it is never guessed (same anti-hallucination convention as
// Job.tag_classification_status).
//
// Intentionally NOT derivable from org data, so never inferred here:
//   - nonpartisan_democracy: needs an explicit designation (poster or admin).
//   - labor unions, ballot measures, coalition tables, voter-education orgs,
//     legislative campaign caucuses: could sit on more than one board.

export const JOB_TYPES = [
  'partisan_party',
  'nonpartisan_democracy',
  'media_content',
  'government_political',
  'government_civil_service',
  'consultant',
  'nonprofit',
] as const;

export type JobType = (typeof JOB_TYPES)[number];

export interface JobTypeResult {
  job_type?: JobType;
  job_type_status: 'inferred' | 'needs_review';
  reason: string;
}

const GOVERNMENT_POLITICAL = new Set(['government_office', 'legislative_body', 'government_caucus']);
const GOVERNMENT_CIVIL_SERVICE = new Set(['government_agency', 'court', 'election_authority', 'public_institution']);

const PARTISAN = new Set(['party_committee', 'pac_super_pac', 'candidate_campaign', 'electoral_organization']);

const CONSULTANT = new Set([
  'political_consulting',
  'tech_data_vendor',
  'creative_media_vendor',
  'legal_compliance_accounting',
  'fundraising_vendor',
  'field_organizing_vendor',
  'training_coaching',
  'service_vendor',
  'freelancer',
]);

const NONPROFIT = new Set([
  'nonprofit_advocacy',
  'foundation',
  'donor_network',
  'community_organization',
  'faith_organization',
  'professional_association',
  'ngo',
  'research_institute',
  'academic_institute',
]);

function needsReview(reason: string): JobTypeResult {
  return { job_type_status: 'needs_review', reason };
}

function inferred(job_type: JobType, reason: string): JobTypeResult {
  return { job_type, job_type_status: 'inferred', reason };
}

export function deriveJobType(org: { sector?: string | null; org_type?: string | null } | null | undefined): JobTypeResult {
  if (!org) return needsReview('no_org');
  const sector = org.sector || '';
  const orgType = org.org_type || '';
  if (!sector) return needsReview('org_has_no_sector');

  switch (sector) {
    case 'government':
      if (GOVERNMENT_POLITICAL.has(orgType)) return inferred('government_political', `government/${orgType}`);
      if (GOVERNMENT_CIVIL_SERVICE.has(orgType)) return inferred('government_civil_service', `government/${orgType}`);
      return needsReview(`government/${orgType || 'unknown'}`);
    case 'media':
      return inferred('media_content', `media/${orgType || 'unknown'}`);
    case 'political':
      if (PARTISAN.has(orgType)) return inferred('partisan_party', `political/${orgType}`);
      return needsReview(`political/${orgType || 'unknown'}`);
    case 'business':
      if (CONSULTANT.has(orgType)) return inferred('consultant', `business/${orgType}`);
      return needsReview(`business/${orgType || 'unknown'}`);
    case 'nonprofit':
      if (NONPROFIT.has(orgType)) return inferred('nonprofit', `nonprofit/${orgType}`);
      return needsReview(`nonprofit/${orgType || 'unknown'}`);
    default:
      return needsReview(`unknown_sector/${sector}`);
  }
}
