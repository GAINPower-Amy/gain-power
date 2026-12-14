// Canonical organization-management check.
// Management is proven by an OrgMembership row reached through the caller's own
// GAIN identity: its gain_id, its auth user ids, or a verified email of that identity.
// Legacy email-only rows are accepted only when the email is verified for this identity.
//
// A row already bound to a different GAIN identity never grants access, is never
// returned and is never rewritten — a matching email is not proof of ownership.

const normalize = (value) => String(value || '').trim().toLowerCase();

export const ADMIN_ROLES = new Set(['primary_admin', 'owner', 'admin']);
export const EDIT_ROLES = new Set(['primary_admin', 'owner', 'admin', 'editor']);

// An unbound (legacy) row may belong to the caller. A row bound to someone else may not.
export const belongsToIdentity = (row, gainId) => !row?.gain_id || !gainId || row.gain_id === gainId;

export const filterOwnMemberships = (rows, gainId) => (rows || []).filter((row) => belongsToIdentity(row, gainId));

// The caller's live GAIN identity. A suspended or deleted identity cannot act.
export const resolveCallerIdentity = async (base44, user) => {
  let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
  if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
  const identity = identities.find((item) => item?.gain_id) || null;
  if (!identity) return null;
  if (identity.status === 'suspended' || identity.status === 'deleted') return null;
  return identity;
};

// Verified addresses of this identity, normalized. Legacy rows match on these only.
export const verifiedIdentityEmails = async (base44, user, identity) => {
  const verified = await base44.asServiceRole.entities.VerifiedEmail.filter(
    { gain_id: identity.gain_id, status: 'verified' }, null, 20
  );
  return Array.from(new Set(
    [identity.user_email, user.email, ...verified.map((v) => v.email)].map(normalize).filter(Boolean)
  ));
};

// Returns 'gain_admin' for platform admins, otherwise the caller's membership role,
// or null when the caller has no management relationship with the organization.
export async function resolveOrgRole(base44, user, orgId) {
  if (user?.role === 'admin') return 'gain_admin';

  const identity = await resolveCallerIdentity(base44, user);
  if (!identity) return null;

  const found = [];
  found.push(...await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, gain_id: identity.gain_id }, null, 20));
  found.push(...await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, auth_user_ids: user.id }, null, 20));

  const emails = await verifiedIdentityEmails(base44, user, identity);
  const byEmail = await Promise.all(
    emails.map((email) => base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, user_email: email }, null, 20))
  );
  byEmail.forEach((rows) => found.push(...rows));

  const editable = filterOwnMemberships(found, identity.gain_id).find((m) => EDIT_ROLES.has(m.org_role));
  return editable ? editable.org_role : null;
}

export const canEditOrg = (role) => role === 'gain_admin' || EDIT_ROLES.has(role);
export const canAdminOrg = (role) => role === 'gain_admin' || ADMIN_ROLES.has(role);