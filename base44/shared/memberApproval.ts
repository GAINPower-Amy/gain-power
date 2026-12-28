// Member approval, enforced at the data layer.
//
// User.member_approved is a locked flag (admin / service role only) that entity
// `create` rules trust. It mirrors MemberProfile.status and is never set from
// caller input. MemberProfile.status stays the single source of truth.

const normalize = (value: unknown) => String(value || '').trim().toLowerCase();

// For service-role functions, which bypass entity rules and must check themselves.
export const isApprovedMember = (user: any) => user?.role === 'admin' || user?.member_approved === true;

export const approvalRequired = () => Response.json({
  error: 'Your GAIN Power membership needs to be approved before you can do this.',
  code: 'MEMBER_APPROVAL_REQUIRED',
}, { status: 403 });

// Approved = a profile tied to this account is approved, none is denied, and the
// account is not banned. Anything ambiguous resolves to "not approved".
export async function resolveMemberApproval(svc: any, user: any) {
  if (!user?.id || user.is_banned) return false;
  const identities = await svc.entities.GAINIdentity.filter({ auth_user_ids: user.id }, null, 5);
  const gainIds = identities.filter((i: any) => i.status === 'active').map((i: any) => i.gain_id).filter(Boolean);
  const profiles = [];
  for (const gainId of gainIds) profiles.push(...await svc.entities.MemberProfile.filter({ gain_id: gainId }, null, 10));
  if (user.email) profiles.push(...await svc.entities.MemberProfile.filter({ user_email: normalize(user.email) }, null, 10));
  return profiles.some((p: any) => p.status === 'approved') && !profiles.some((p: any) => p.status === 'denied');
}

export async function syncUserApproval(svc: any, user: any) {
  const approved = await resolveMemberApproval(svc, user);
  if ((user.member_approved === true) !== approved) {
    await svc.entities.User.update(user.id, { member_approved: approved });
    return { user_id: user.id, member_approved: approved, changed: true };
  }
  return { user_id: user.id, member_approved: approved, changed: false };
}

// Every login account tied to a profile, by permanent identity first, then email.
export async function syncProfileApproval(svc: any, profile: any) {
  const users = new Map<string, any>();
  if (profile?.gain_id) {
    const identities = await svc.entities.GAINIdentity.filter({ gain_id: profile.gain_id }, null, 5);
    for (const id of identities.flatMap((i: any) => i.auth_user_ids || [])) {
      const user = await svc.entities.User.get(id).catch(() => null);
      if (user) users.set(user.id, user);
    }
  }
  if (profile?.user_email) {
    const byEmail = await svc.entities.User.filter({ email: normalize(profile.user_email) }, null, 5);
    byEmail.forEach((user: any) => users.set(user.id, user));
  }
  const results = [];
  for (const user of users.values()) results.push(await syncUserApproval(svc, user));
  return results;
}
