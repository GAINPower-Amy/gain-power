/**
 * Generate clean URLs for directory profiles
 */

export const getOrgUrl = (org) => {
  if (!org) return '/OrgProfile';
  return org.slug ? `/org/${org.slug}` : `/org/${org.id}`;
};

export const getMemberUrl = (profile) => {
  if (!profile) return '/MemberProfileView';
  // Canonical member profile URL. /user/ and /member/ tier-prefixed URLs are legacy
  // and redirect here — URLs must not change when membership tier changes, and
  // emails must never be used as URL slugs (PII in logs/history/analytics).
  return profile.slug ? `/profile/${profile.slug}` : `/profile/${profile.id}`;
};