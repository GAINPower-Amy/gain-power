// Shared GAIN Talent ATS provisioning module.
// POSTs company provisioning events to the ATS app's provisionCompany function.
// Fire-and-forget: webhook callers wrap invocations in waitUntil so webhook
// responses are never delayed. Never throws — returns a result object instead.
import { secrets } from "base44:runtime";
import { resolveIdentity } from "./gainSync.ts";

interface AtsOrg {
  id: string;
  org_name?: string;
  name?: string;
  membership_plan?: string;
  membership_expires_at?: string;
  claimed_by_email?: string;
  modules?: string[];
}

interface ProvisionResult {
  status?: "success" | "error";
  skipped?: string;
  [key: string]: unknown;
}

// Provision (or cancel) a company in the GAIN Talent ATS.
// status: "active" when the org's membership grants the ats module, "cancelled"
// when the membership is removed (subscription deleted). Resolves the org's
// primary admin/owner from OrgMembership for the ATS owner fields, falling back
// to the org's claimed_by_email. If either secret is missing, logs and returns
// { skipped: "not_configured" } without throwing.
export async function provisionAtsCompany(
  base44,
  org: AtsOrg | null | undefined,
  opts: { status: "active" | "cancelled" }
): Promise<ProvisionResult> {
  if (!org || !org.id) {
    return { skipped: "no_org" };
  }

  const url = secrets.get("ATS_PROVISION_URL");
  const secret = secrets.get("GAIN_PARTNER_SECRET");
  if (!url || !secret) {
    console.log("ATS provision skipped — ATS_PROVISION_URL or GAIN_PARTNER_SECRET not configured");
    return { skipped: "not_configured" };
  }

  // Resolve the org's primary admin/owner from OrgMembership; fall back to the
  // claimed-by email retained on the Organization record.
  let ownerEmail: string | null = org.claimed_by_email || null;
  let ownerName: string | null = null;
  try {
    const memberships = await base44.asServiceRole.entities.OrgMembership.filter({
      org_id: org.id,
      org_role: { $in: ["primary_admin", "owner"] }
    });
    const m = memberships[0];
    if (m?.user_email) ownerEmail = m.user_email;
    if (ownerEmail) {
      const identity = await resolveIdentity(base44, ownerEmail);
      ownerName = identity.person_name;
    }
  } catch (e) {
    console.error("ATS provision owner lookup error", e?.message || e);
  }

  const body = {
    gain_org_id: org.id,
    org_name: org.org_name || org.name || null,
    tier: org.membership_plan || null,
    status: opts.status,
    expires_at: org.membership_expires_at || null,
    owner_email: ownerEmail || null,
    owner_name: ownerName
  };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-gain-partner-secret": secret
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000)
    });
    if (res.ok) {
      console.log(`ATS provision ${opts.status} ok for org ${org.id}`);
      return { status: "success", http_status: res.status, org_id: org.id, ats_status: opts.status };
    }
    const text = await res.text().catch(() => "");
    console.error(`ATS provision ${opts.status} failed for org ${org.id}: HTTP ${res.status}`, text.slice(0, 200));
    return { status: "error", http_status: res.status, org_id: org.id, error: `HTTP ${res.status}` };
  } catch (e) {
    console.error(`ATS provision ${opts.status} error for org ${org.id}`, e?.message || e);
    return { status: "error", org_id: org.id, error: e?.message || String(e) };
  }
}