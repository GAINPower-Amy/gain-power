import { createClientFromRequest } from "npm:@base44/sdk";
import { alertAdmins } from "../../shared/adminAlert.ts";
import { sanitizeWebUrl } from "../../shared/security.ts";

const normalize = (value) => String(value || "").trim().toLowerCase();
function domain(value) {
  if (!value) return "";
  let url = String(value).trim();
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  const hostname = new URL(url).hostname.toLowerCase();
  return hostname.startsWith("www.") ? hostname.slice(4) : hostname;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    const body = await req.json();
    const orgId = String(body.org_id || "");
    const claimEmail = normalize(body.email);
    const accountEmail = normalize(user.email);
    const authorizedRepresentativeAttested = body.authorized_representative_attested === true;
    if (!orgId || !claimEmail) return Response.json({ error: "Organization and verified email are required" }, { status: 400 });
    if (!authorizedRepresentativeAttested) return Response.json({ error: "You must attest that you are authorized to represent this organization" }, { status: 400 });

    let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
    if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
    const identity = identities[0];
    if (!identity?.gain_id) return Response.json({ error: "GAIN identity not initialized" }, { status: 409 });

    const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ gain_id: identity.gain_id });
    const profile = profiles[0];
    if (!profile?.onboarding_complete) {
      return Response.json({
        error: "Complete your personal GAIN profile before claiming an organization.",
        code: "PERSON_PROFILE_REQUIRED"
      }, { status: 409 });
    }

    const verified = await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, email: claimEmail, status: "verified" });
    const currentLoginRows = await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, email: accountEmail, status: "verified" });
    const isPrimary = claimEmail === accountEmail && currentLoginRows.length > 0;
    if (!isPrimary && !verified[0]) return Response.json({ error: "Verify this email in Settings before using it for a claim" }, { status: 403 });

    const org = await base44.asServiceRole.entities.Organization.get(orgId);
    const isArchived = org && (org.status === "archived" || org.listing_status === "archived" || org.listing_status === "removed");
    const isPublicListing = org && !isArchived && (org.listing_status === "public" || org.status === "approved");
    if (!isPublicListing) return Response.json({ error: "Organization not found or not currently claimable" }, { status: 404 });
    if (org.claim_status === "approved") return Response.json({ error: "This organization is already claimed" }, { status: 409 });

    const duplicate = await base44.asServiceRole.entities.OrganizationClaim.filter({
      org_id: orgId, claimant_gain_id: identity.gain_id, status: "pending"
    });
    if (duplicate[0]) return Response.json({ error: "You already have a pending claim for this organization" }, { status: 409 });

    let orgDomain = "";
    try { orgDomain = domain(org.website); } catch { orgDomain = ""; }
    const emailDomain = claimEmail.split("@")[1] || "";
    const domainMatch = !!orgDomain && emailDomain === orgDomain;

    // Supporting evidence is rendered as a link for the reviewing admin, so it must
    // be a real http(s) URL. A javascript:/data: value is refused, not stored.
    const rawSupportingUrl = String(body.supporting_url || "").trim();
    const supportingUrl = sanitizeWebUrl(rawSupportingUrl, 1000);
    if (rawSupportingUrl && !supportingUrl) {
      return Response.json({ error: "Supporting evidence must be a full link starting with https://" }, { status: 400 });
    }

    if (!domainMatch && (!String(body.relationship || "").trim() || !String(body.domain_difference_reason || "").trim() || !supportingUrl)) {
      return Response.json({ error: "When your email domain does not match, describe your relationship, explain the difference, and provide supporting evidence" }, { status: 400 });
    }

    const claim = await base44.asServiceRole.entities.OrganizationClaim.create({
      org_id: orgId,
      org_name: org.org_name,
      claimant_user_id: user.id,
      claimant_gain_id: identity.gain_id,
      claimant_account_email: accountEmail,
      claim_email: claimEmail,
      email_verified: true,
      domain_match: domainMatch,
      authorized_representative_attested: true,
      attested_at: new Date().toISOString(),
      role_title: String(body.role_title || "").trim(),
      relationship: String(body.relationship || "").trim(),
      domain_difference_reason: String(body.domain_difference_reason || "").trim(),
      supporting_url: supportingUrl,
      note: String(body.note || "").trim(),
      status: "pending"
    });

    await base44.asServiceRole.entities.Organization.update(orgId, {
      claim_status: "pending",
      claimed_by_email: claimEmail
    });
    await alertAdmins(base44, {
      kind: "org_claim",
      title: `Org claim pending: ${org.org_name}`,
      body: `${claimEmail}${domainMatch ? " (domain matches)" : " (domain does NOT match — needs review)"}`,
      external_id: `claim:${claim.id}`,
      metadata: { claim_id: claim.id, org_id: orgId },
    });
    return Response.json({ success: true, status: "pending", claim_id: claim.id, domain_match: domainMatch });
  } catch (error) {
    console.error("submitOrganizationClaim error", error);
    return Response.json({ error: error.message || "Unable to submit claim" }, { status: 500 });
  }
});