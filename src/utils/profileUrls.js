/**
 * Generate clean URLs for directory profiles
 */

export const getOrgUrl = (org) => {
  if (!org) return '/OrgProfile';
  return org.slug ? `/org/${org.slug}` : `/org/${org.id}`;
};

export const getMemberUrl = (profile) => {
  if (!profile) return '/MemberProfileView';
  // Use email as slug for members (clean, unique, editable)
  return profile.user_email ? `/member/${encodeURIComponent(profile.user_email)}` : `/member/${profile.id}`;
};