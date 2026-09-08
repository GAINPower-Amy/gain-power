// Lightweight profile-completeness score for Organization records.
// Used as a ranking tiebreaker so more complete profiles surface above
// sparse ones within the same membership tier. Not a UI meter — keep simple.
export function orgCompletenessScore(org) {
  if (!org) return 0;
  let score = 0;

  const has = (v) => v && String(v).trim().length > 0;
  const hasArr = (v) => Array.isArray(v) && v.length > 0;

  if (has(org.org_name)) score += 5;
  if (has(org.tagline)) score += 5;
  if (has(org.about)) score += 15;
  if (has(org.logo)) score += 10;
  if (has(org.cover_image)) score += 10;
  if (has(org.primary_location)) score += 5;
  if (has(org.website)) score += 5;
  if (has(org.contact_email)) score += 5;
  if (hasArr(org.tags) || hasArr(org.categories)) score += 10;
  if (hasArr(org.states_served)) score += 5;
  if (hasArr(org.issue_focus)) score += 5;
  if (hasArr(org.program_tactic_focus)) score += 5;
  if (has(org.geography_scope)) score += 3;
  if (has(org.legal_structure)) score += 3;
  if (has(org.founding_year)) score += 2;
  if (has(org.team_size)) score += 2;
  if (has(org.pricing_summary) || has(org.pricing_narrative)) score += 5;

  return score;
}