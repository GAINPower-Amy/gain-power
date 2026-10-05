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

    const { email } = await req.json();
    const target = normalize(email);
    const account = normalize(user.email);
    if (!target || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target)) {
      return Response.json({ error: "Enter a valid email address" }, { status: 400 });
    }

    const identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
    const identity = identities[0] || (await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id }))[0];
    if (!identity?.gain_id) return Response.json({ error: "Your GAIN identity is not initialized yet. Please refresh and try again." }, { status: 409 });

    const claimed = await base44.asServiceRole.entities.VerifiedEmail.filter({ email: target, status: "verified" });
    if (claimed.some((r) => r.gain_id && r.gain_id !== identity.gain_id)) {
      return Response.json({ error: "That email is already verified on another GAIN account" }, { status: 409 });
    }

    const existing = await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, email: target });
    if (existing[0]?.status === "verified") return Response.json({ success: true, already_verified: true });
    if (existing[0]?.last_sent_at && Date.now() - new Date(existing[0].last_sent_at).getTime() < 60000) {
      return Response.json({ error: "Please wait one minute before requesting another code" }, { status: 429 });
    }

    // Global per-user cap: limit how many distinct addresses one user can send
    // verification mail to per day, so this endpoint can't be turned into an
    // outbound spam/phishing relay against arbitrary victims.
    const DAILY_SEND_CAP = 10;
    const sinceIso = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const recentSent = await base44.asServiceRole.entities.VerifiedEmail.filter({
      user_id: user.id,
      last_sent_at: { $gte: sinceIso },
    });
    if ((recentSent?.length || 0) >= DAILY_SEND_CAP) {
      return Response.json({ error: "You've reached the daily limit for email verification requests. Please try again later." }, { status: 429 });
    }

    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, "0");
    const now = new Date();
    const data = {
      user_id: user.id,
      gain_id: identity.gain_id,
      account_email: account,
      email: target,
      status: "pending",
      verification_code_hash: await hash(code),
      verification_expires_at: new Date(now.getTime() + 15 * 60 * 1000).toISOString(),
      last_sent_at: now.toISOString(),
      failed_attempts: 0
    };
    if (existing[0]) await base44.asServiceRole.entities.VerifiedEmail.update(existing[0].id, data);
    else await base44.asServiceRole.entities.VerifiedEmail.create(data);

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: target,
      subject: "Verify this email for your GAIN Power account",
      body: `Your GAIN Power verification code is: ${code}\n\nThis code expires in 15 minutes. If you did not request it, you can ignore this email. This verifies control of the email address only; organization access still requires GAIN Power administrator approval.`
    });
    return Response.json({ success: true });
  } catch (error) {
    console.error("requestEmailVerification error", error);
    return Response.json({ error: "Unable to send verification code" }, { status: 500 });
  }
});