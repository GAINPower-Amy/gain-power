import { createClientFromRequest } from "npm:@base44/sdk";

const normalize = (value) => String(value || "").trim().toLowerCase();
const hash = async (value) => {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    const { email, code } = await req.json();
    const target = normalize(email);
    const account = normalize(user.email);
    const identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
    const identity = identities[0] || (await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id }))[0];
    if (!identity?.gain_id) return Response.json({ error: "Your GAIN identity is not initialized yet" }, { status: 409 });

    const records = await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, email: target });
    const record = records[0];
    if (!record || record.status !== "pending") return Response.json({ error: "No pending verification found" }, { status: 404 });
    if (new Date(record.verification_expires_at).getTime() < Date.now()) return Response.json({ error: "That code has expired" }, { status: 410 });
    if ((record.failed_attempts || 0) >= 5) return Response.json({ error: "Too many attempts. Request a new code." }, { status: 429 });
    if (await hash(String(code || "").trim()) !== record.verification_code_hash) {
      await base44.asServiceRole.entities.VerifiedEmail.update(record.id, { failed_attempts: (record.failed_attempts || 0) + 1 });
      return Response.json({ error: "Incorrect verification code" }, { status: 400 });
    }
    const conflicts = await base44.asServiceRole.entities.VerifiedEmail.filter({ email: target, status: "verified" });
    if (conflicts.some((r) => r.gain_id && r.gain_id !== identity.gain_id)) {
      return Response.json({ error: "That email is already verified on another GAIN account" }, { status: 409 });
    }

    const now = new Date().toISOString();
    await base44.asServiceRole.entities.VerifiedEmail.update(record.id, {
      user_id: user.id,
      gain_id: identity.gain_id,
      account_email: account,
      status: "verified", verified_at: now,
      verification_code_hash: null, verification_expires_at: null, failed_attempts: 0,
      can_login: true,
      is_primary: false
    });

    const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ gain_id: identity.gain_id });
    if (profiles[0]) {
      const profile = profiles[0];
      const primary = normalize(profile.user_email);
      const alternates = Array.from(new Set((profile.alternate_emails || []).map(normalize).filter(Boolean)));
      if (target !== primary && !alternates.includes(target)) alternates.push(target);
      await base44.asServiceRole.entities.MemberProfile.update(profile.id, { alternate_emails: alternates });
    }

    return Response.json({ success: true, gain_id: identity.gain_id });
  } catch (error) {
    console.error("confirmEmailVerification error", error);
    return Response.json({ error: "Unable to verify email" }, { status: 500 });
  }
});