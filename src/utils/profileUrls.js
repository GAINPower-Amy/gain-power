/**
 * Generate clean URLs for directory profiles
 */

export const getOrgUrl = (org) => {
  if (!org) return '/OrgProfile';
  return org.slug ? `/org/${org.slug}` : `/org/${org.id}`;
};

export const getMemberUrl = (profile) => {
  if (!profile) return '/MemberProfileView';
  return profile.slug ? `/profile/${profile.slug}` : `/profile/${profile.id}`;
};