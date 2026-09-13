import { createClientFromRequest } from "npm:@base44/sdk";
import { waitUntil } from "base44:runtime";
import { syncToHub } from "../../shared/gainSync.ts";

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== "admin") return Response.json({ error: "Administrator access required" }, { status: 403 });
    const { claim_id, action, review_note } = await req.json();
    if (!claim_id || !["approve", "deny"].includes(action)) return Response.json({ error: "Valid claim and action required" }, { status: 400 });

    const claim = await base44.asServiceRole.entities.OrganizationClaim.get(claim_id);
    if (!claim || claim.status !== "pending") return Response.json({ error: "Pending claim not found" }, { status: 404 });
    if (action === "approve" && claim.authorized_representative_attested !== true) {
      return Response.json({ error: "This claim cannot be approved without the claimant's authorized-representative attestation" }, { status: 409 });
    }
    const org = await base44.asServiceRole.entities.Organization.get(claim.org_id);
    if (!org) return Response.json({ error: "Organization not found" }, { status: 404 });

    const reviewed = { status: action === "approve" ? "approved" : "denied", reviewed_by_email: user.email, reviewed_at: new Date().toISOString(), review_note: String(review_note || "") };
    await base44.asServiceRole.entities.OrganizationClaim.update(claim.id, reviewed);

    if (action === "approve") {
      let identity = null;
      if (claim.claimant_gain_id) {
        const identities = await base44.asServiceRole.entities.GAINIdentity.filter({ gain_id: claim.claimant_gain_id });
        identity = identities[0] || null;
      }
      if (!identity && claim.claimant_user_id) {
        const identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: claim.claimant_user_id });
        identity = identities[0] || null;
      }
      if (!identity?.gain_id) return Response.json({ error: "Claimant GAIN identity could not be resolved" }, { status: 409 });

      const memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: org.id, gain_id: identity.gain_id });
      if (!memberships[0]) {
        await base44.asServiceRole.entities.OrgMembership.create({
          org_id: org.id,
          gain_id: identity.gain_id,
          auth_user_ids: identity.auth_user_ids || [claim.claimant_user_id].filter(Boolean),
          user_email: claim.claimant_account_email || identity.user_email,
          org_role: "primary_admin"
        });
      }
      await base44.asServiceRole.entities.Organization.update(org.id, {
        claim_status: "approved",
        claimed_by_gain_id: identity.gain_id,
        claimed_by_email: claim.claim_email
      });
      waitUntil((async () => {
        try {
          const claimantEmail = claim.claim_email || claim.claimant_account_email;
          await syncToHub(base44, { action_type: "claimed_org", source_record_id: org.id, entity_name: "Organization", email: claimantEmail, person_name: identity.display_name, gain_id: identity.gain_id, event_key: org.id, event_name: org.org_name, action_detail: org.org_name, payload: { org_id: org.id, claim_id: claim.id } });
        } catch (e) { console.error("hub sync claimed_org error", e?.message || e); }
      })());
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