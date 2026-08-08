import { createClientFromRequest } from "npm:@base44/sdk";

const encoder = new TextEncoder();

function secretsMatch(provided: string, expected: string) {
  const a = encoder.encode(provided);
  const b = encoder.encode(expected);
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) mismatch |= a[i] ^ b[i];
  return mismatch === 0;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return Response.json({ allowed: false, reason: "method_not_allowed" }, { status: 405 });
  }

  const expectedSecret = Deno.env.get("GAIN_ID_GATE_SECRET") || "";
  const providedSecret = req.headers.get("x-gain-id-gate-secret") || "";
  if (!expectedSecret) {
    console.error("GAIN_ID_GATE_SECRET is not configured");
    return Response.json({ allowed: false, reason: "gate_not_configured" }, { status: 503 });
  }
  if (!providedSecret || !secretsMatch(providedSecret, expectedSecret)) {
    return Response.json({ allowed: false, reason: "unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!email || !email.includes("@") || email.length > 254) {
      return Response.json({ allowed: false, reason: "invalid_email" }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);

    const users = await base44.asServiceRole.entities.User.filter({ email });
    const activeUser = users.find((user) => !user.is_banned);
    if (activeUser) {
      return Response.json({
        allowed: true,
        reason: activeUser.role === "admin" ? "administrator" : "existing_authorized_user",
      });
    }

    const identityLinks = await base44.asServiceRole.entities.GAINIdentityLink.filter({
      linked_email: email,
    });

    const activeLinks = identityLinks.filter((link) =>
      link.status === "active" && link.app_key === "gain-power"
    );

    for (const link of activeLinks) {
      const linkedUsers = await base44.asServiceRole.entities.User.filter({
        email: String(link.user_email || "").trim().toLowerCase(),
      });
      const linkedUser = linkedUsers.find((user) => !user.is_banned);
      if (linkedUser) {
        return Response.json({
          allowed: true,
          reason: linkedUser.role === "admin" ? "linked_administrator" : "linked_authorized_user",
        });
      }
    }

    const applications = await base44.asServiceRole.entities.AccessApplication.filter({ email });
    if (applications.some((application) => application.status === "approved")) {
      return Response.json({ allowed: true, reason: "approved_application" });
    }

    return Response.json({
      allowed: false,
      reason: "approval_required",
      application_url: "/Apply",
    }, { status: 403 });
  } catch (error) {
    console.error("verifyGAINIDAccess error:", error);
    return Response.json({ allowed: false, reason: "verification_failed" }, { status: 500 });
  }
});
