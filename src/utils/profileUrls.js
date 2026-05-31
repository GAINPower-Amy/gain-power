/**
 * Generate clean URLs for directory profiles
 */

export const getOrgUrl = (org) => {
  if (!org) return '/OrgProfile';
  return org.slug ? `/org/${org.slug}` : `/org/${org.id}`;
};

export const getMemberUrl = (profile) => {
  if (!profile) return '/MemberProfileView';
  const isPaid = profile.membership_plan === 'individual_monthly' || profile.membership_plan === 'individual_annual';
  const prefix = isPaid ? '/member' : '/user';
  return profile.slug ? `${prefix}/${profile.slug}` : `${prefix}/${profile.id}`;
};