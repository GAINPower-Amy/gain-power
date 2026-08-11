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
    const records = await base44.asServiceRole.entities.VerifiedEmail.filter({ account_email: account, email: target });
    const record = records[0];
    if (!record || record.status !== "pending") return Response.json({ error: "No pending verification found" }, { status: 404 });
    if (new Date(record.verification_expires_at).getTime() < Date.now()) return Response.json({ error: "That code has expired" }, { status: 410 });
    if ((record.failed_attempts || 0) >= 5) return Response.json({ error: "Too many attempts. Request a new code." }, { status: 429 });
    if (await hash(String(code || "").trim()) !== record.verification_code_hash) {
      await base44.asServiceRole.entities.VerifiedEmail.update(record.id, { failed_attempts: (record.failed_attempts || 0) + 1 });
      return Response.json({ error: "Incorrect verification code" }, { status: 400 });
    }
    await base44.asServiceRole.entities.VerifiedEmail.update(record.id, {
      status: "verified", verified_at: new Date().toISOString(),
      verification_code_hash: null, verification_expires_at: null, failed_attempts: 0
    });
    return Response.json({ success: true });
  } catch (error) {
    console.error("confirmEmailVerification error", error);
    return Response.json({ error: "Unable to verify email" }, { status: 500 });
  }
});