// Canonical organization-management check.
// Management is proven by an OrgMembership row reached through the caller's own
// GAIN identity: its gain_id, its auth user ids, or a verified email of that identity.
// Legacy email-only rows are accepted only when the email is verified for this identity.

const normalize = (value) => String(value || '').trim().toLowerCase();

export const ADMIN_ROLES = new Set(['primary_admin', 'owner', 'admin']);
export const EDIT_ROLES = new Set(['primary_admin', 'owner', 'admin', 'editor']);

// Returns 'gain_admin' for platform admins, otherwise the caller's membership role,
// or null when the caller has no management relationship with the organization.
export async function resolveOrgRole(base44, user, orgId) {
  if (user?.role === 'admin') return 'gain_admin';

  let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
  if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
  const identity = identities[0];
  if (!identity?.gain_id) return null;

  const found = [];
  found.push(...await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, gain_id: identity.gain_id }, null, 20));
  found.push(...await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, auth_user_ids: user.id }, null, 20));

  const verified = await base44.asServiceRole.entities.VerifiedEmail.filter(
    { gain_id: identity.gain_id, status: 'verified' }, null, 20
  );
  const emails = Array.from(new Set(
    [identity.user_email, user.email, ...verified.map((v) => v.email)].map(normalize).filter(Boolean)
  ));
  const byEmail = await Promise.all(
    emails.map((email) => base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, user_email: email }, null, 20))
  );
  byEmail.forEach((rows) => found.push(...rows));

  const editable = found.find((m) => EDIT_ROLES.has(m.org_role));
  return editable ? editable.org_role : null;
}

export const canEditOrg = (role) => role === 'gain_admin' || EDIT_ROLES.has(role);
export const canAdminOrg = (role) => role === 'gain_admin' || ADMIN_ROLES.has(role);