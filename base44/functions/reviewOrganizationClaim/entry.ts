import { createClientFromRequest } from "npm:@base44/sdk";

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== "admin") return Response.json({ error: "Administrator access required" }, { status: 403 });
    const { claim_id, action, review_note } = await req.json();
    if (!claim_id || !["approve", "deny"].includes(action)) return Response.json({ error: "Valid claim and action required" }, { status: 400 });

    const claim = await base44.asServiceRole.entities.OrganizationClaim.get(claim_id);
    if (!claim || claim.status !== "pending") return Response.json({ error: "Pending claim not found" }, { status: 404 });
    const org = await base44.asServiceRole.entities.Organization.get(claim.org_id);
    if (!org) return Response.json({ error: "Organization not found" }, { status: 404 });

    const reviewed = { status: action === "approve" ? "approved" : "denied", reviewed_by_email: user.email, reviewed_at: new Date().toISOString(), review_note: String(review_note || "") };
    await base44.asServiceRole.entities.OrganizationClaim.update(claim.id, reviewed);

    if (action === "approve") {
      const memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: org.id, user_email: claim.claimant_account_email });
      if (!memberships[0]) await base44.asServiceRole.entities.OrgMembership.create({ org_id: org.id, user_email: claim.claimant_account_email, org_role: "owner" });
      await base44.asServiceRole.entities.Organization.update(org.id, { claim_status: "approved", is_verified: true, claimed_by_email: claim.claim_email });
    } else {
      const others = await base44.asServiceRole.entities.OrganizationClaim.filter({ org_id: org.id, status: "pending" });
      await base44.asServiceRole.entities.Organization.update(org.id, { claim_status: others.length ? "pending" : "denied", claimed_by_email: others[0]?.claim_email || null });
    }
    return Response.json({ success: true, status: reviewed.status });
  } catch (error) {
    console.error("reviewOrganizationClaim error", error);
    return Response.json({ error: error.message || "Unable to review claim" }, { status: 500 });
  }
});