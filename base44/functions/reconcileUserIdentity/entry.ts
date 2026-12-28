import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { syncUserApproval } from '../../shared/memberApproval.ts';

const normalize = (value: unknown) => String(value || '').trim().toLowerCase();
const unique = (values: unknown[]) => Array.from(new Set(values.filter(Boolean).map(String)));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id || !user?.email) {
      return Response.json({ error: 'Authentication required' }, { status: 401 });
    }

    const email = normalize(user.email);
    const now = new Date().toISOString();

    let identity = null;
    let profile = null;

    // 1) Prefer permanent auth-account linkage, never email, once it exists.
    const byAuthUser = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
    if (byAuthUser.length) identity = byAuthUser[0];

    if (!identity) {
      const byPrimaryUser = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
      if (byPrimaryUser.length) identity = byPrimaryUser[0];
    }

    // 2) A previously verified email can resolve this auth account to a GAIN identity.
    if (!identity) {
      const verifiedForUser = await base44.asServiceRole.entities.VerifiedEmail.filter({ user_id: user.id, status: 'verified' });
      const linked = verifiedForUser.find((v: any) => v.gain_id);
      if (linked?.gain_id) {
        const rows = await base44.asServiceRole.entities.GAINIdentity.filter({ gain_id: linked.gain_id });
        if (rows.length) identity = rows[0];
      }
    }

    // 3) Migration fallback: current authenticated email may match an old identity/profile.
    if (!identity) {
      const legacyIdentities = await base44.asServiceRole.entities.GAINIdentity.filter({ user_email: email });
      if (legacyIdentities.length) identity = legacyIdentities[0];
    }

    if (identity?.gain_id) {
      const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ gain_id: identity.gain_id });
      if (profiles.length) profile = profiles[0];
    }

    if (!profile) {
      const exactProfiles = await base44.asServiceRole.entities.MemberProfile.filter({ user_email: email });
      if (exactProfiles.length) profile = exactProfiles[0];
    }

    if (!profile) {
      const alternateProfiles = await base44.asServiceRole.entities.MemberProfile.filter({ alternate_emails: email });
      if (alternateProfiles.length === 1) profile = alternateProfiles[0];
      if (alternateProfiles.length > 1) {
        return Response.json({ error: 'Identity conflict: this login email appears on multiple profiles', code: 'PROFILE_EMAIL_CONFLICT' }, { status: 409 });
      }
    }

    // If a migrated profile already has a GAIN ID, use that identity rather than creating another.
    if (!identity && profile?.gain_id) {
      const rows = await base44.asServiceRole.entities.GAINIdentity.filter({ gain_id: profile.gain_id });
      if (rows.length) identity = rows[0];
    }

    // Do not allow one verified email to be attached to two humans.
    const emailRows = await base44.asServiceRole.entities.VerifiedEmail.filter({ email, status: 'verified' });
    const conflictingEmail = emailRows.find((v: any) => v.gain_id && identity?.gain_id && v.gain_id !== identity.gain_id);
    if (conflictingEmail) {
      return Response.json({ error: 'This verified email is already linked to another GAIN identity', code: 'VERIFIED_EMAIL_CONFLICT' }, { status: 409 });
    }

    if (!identity) {
      const gainId = profile?.gain_id || crypto.randomUUID();
      identity = await base44.asServiceRole.entities.GAINIdentity.create({
        gain_id: gainId,
        user_email: profile?.user_email ? normalize(profile.user_email) : email,
        primary_user_id: user.id,
        auth_user_ids: [user.id],
        display_name: profile?.full_name || user.full_name || email.split('@')[0],
        status: 'active',
        identity_version: 2,
        last_login_at: now,
      });
      await base44.asServiceRole.entities.GAINAuditEvent.create({
        gain_id: gainId,
        subject_email: email,
        actor_email: email,
        event_type: 'identity_created',
        scopes: [],
        metadata: { identity_version: 2, source: 'reconcileUserIdentity' },
        occurred_at: now,
      });
    } else {
      if (identity.status !== 'active') {
        return Response.json({ error: 'GAIN identity is not active' }, { status: 403 });
      }
      const authUserIds = unique([...(identity.auth_user_ids || []), user.id]);
      await base44.asServiceRole.entities.GAINIdentity.update(identity.id, {
        primary_user_id: identity.primary_user_id || user.id,
        auth_user_ids: authUserIds,
        identity_version: 2,
        last_login_at: now,
      });
      identity = { ...identity, primary_user_id: identity.primary_user_id || user.id, auth_user_ids: authUserIds, identity_version: 2, last_login_at: now };
    }

    // Ensure the authenticated login email is represented as verified when Base44 has verified it.
    const existingCurrentEmail = emailRows.find((v: any) => !v.gain_id || v.gain_id === identity.gain_id);
    const verifiedStatus = user.is_verified === false ? 'pending' : 'verified';
    if (existingCurrentEmail) {
      await base44.asServiceRole.entities.VerifiedEmail.update(existingCurrentEmail.id, {
        user_id: user.id,
        gain_id: identity.gain_id,
        account_email: email,
        status: verifiedStatus,
        verified_at: verifiedStatus === 'verified' ? (existingCurrentEmail.verified_at || now) : existingCurrentEmail.verified_at,
        can_login: true,
        is_primary: normalize(identity.user_email) === email,
      });
    } else {
      await base44.asServiceRole.entities.VerifiedEmail.create({
        user_id: user.id,
        gain_id: identity.gain_id,
        account_email: email,
        email,
        status: verifiedStatus,
        verified_at: verifiedStatus === 'verified' ? now : undefined,
        can_login: true,
        is_primary: normalize(identity.user_email) === email,
        failed_attempts: 0,
      });
    }

    // Authenticated User and public MemberProfile are separate, but every real user gets a linked profile shell.
    if (!profile) {
      const applications = await base44.asServiceRole.entities.AccessApplication.filter({ email });
      const approvedApplication = applications.find((a: any) => a.status === 'approved');
      const pendingApplication = applications.find((a: any) => a.status === 'pending');
      const sourceApplication = approvedApplication || pendingApplication;
      profile = await base44.asServiceRole.entities.MemberProfile.create({
        gain_id: identity.gain_id,
        user_email: email,
        alternate_emails: [],
        full_name: sourceApplication?.full_name || user.full_name || email.split('@')[0],
        phone_number: sourceApplication?.phone_number || '',
        current_employer: sourceApplication?.organization || '',
        current_title: sourceApplication?.current_role || '',
        linkedin_url: sourceApplication?.linkedin_url || '',
        experience_level: sourceApplication?.experience_level,
        skills: sourceApplication?.skills_text ? sourceApplication.skills_text.split(',').map((s: string) => s.trim()).filter(Boolean) : [],
        status: user.role === 'admin' || approvedApplication ? 'approved' : 'pending_approval',
        membership_plan: 'free',
        onboarding_complete: false,
        is_beta: false,
      });
    } else {
      const alternates = unique(profile.alternate_emails || []).map(normalize).filter((e) => e && e !== normalize(profile.user_email));
      if (email !== normalize(profile.user_email) && !alternates.includes(email)) alternates.push(email);
      const patch: Record<string, unknown> = { gain_id: identity.gain_id, alternate_emails: alternates };
      await base44.asServiceRole.entities.MemberProfile.update(profile.id, patch);
      profile = { ...profile, ...patch };
    }

    // Someone approved before they registered gets their approval flag on first login.
    // A failure here must not block sign-in; the account simply stays unapproved.
    await syncUserApproval(base44.asServiceRole, user).catch((e: any) => console.error('approval sync failed', e?.message));

    return Response.json({
      success: true,
      identity: {
        gain_id: identity.gain_id,
        primary_email: identity.user_email,
        primary_user_id: identity.primary_user_id,
        auth_user_ids: identity.auth_user_ids || [user.id],
        status: identity.status,
      },
      profile,
      account: { user_id: user.id, login_email: email, role: user.role, is_verified: user.is_verified !== false },
    });
  } catch (error) {
    console.error('reconcileUserIdentity error:', error);
    return Response.json({ error: error?.message || 'Unable to reconcile GAIN identity' }, { status: 500 });
  }
});