import { createClientFromRequest } from "npm:@base44/sdk";

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
const BASE_ID = "appwfA65bXOqGK8Zl";
const ORGS_TABLE = "tblile4GPUZmp8jMZ";
function clean(v: unknown, max = 2000) { return typeof v === "string" ? v.trim().slice(0, max) : ""; }
function esc(v: string) { return v.replace(/\\/g, "\\\\").replace(/'/g, "\\'"); }
async function airtable(base44: any, path: string, init: RequestInit = {}) {
  const { accessToken } = await base44.asServiceRole.connectors.getConnection("airtable");
  if (!accessToken) throw new Error("Airtable connector not connected");
  const res = await fetch(`https://api.airtable.com/v0${path}`, { ...init, headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json", ...(init.headers || {}) } });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `Airtable ${res.status}`);
  return data;
}
export default async function(req: Request) {
  const base44 = createClientFromRequest(req);
  if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const body = await req.json().catch(() => ({}));
    const orgId = clean(body.org_id, 200) || clean(body.data_id, 200);
    if (!orgId) return Response.json({ error: "org_id_required" }, { status: 400 });
    const org = await base44.asServiceRole.entities.Organization.get(orgId);
    if (!org) return Response.json({ error: "org_not_found" }, { status: 404 });
    const name = clean(org.org_name, 500);
    const website = clean(org.website, 2000);
    let matches: any[] = [];
    const q1 = new URLSearchParams({ filterByFormula: `{GAINPower Organization Record ID}='${esc(orgId)}'`, maxRecords: "2" });
    matches = (await airtable(base44, `/${BASE_ID}/${ORGS_TABLE}?${q1}`)).records || [];
    if (!matches.length && website) {
      const q2 = new URLSearchParams({ filterByFormula: `LOWER({Website})='${esc(website.toLowerCase())}'`, maxRecords: "2" });
      matches = (await airtable(base44, `/${BASE_ID}/${ORGS_TABLE}?${q2}`)).records || [];
    }
    if (!matches.length && name) {
      const q3 = new URLSearchParams({ filterByFormula: `LOWER({Organization Name})='${esc(name.toLowerCase())}'`, maxRecords: "2" });
      matches = (await airtable(base44, `/${BASE_ID}/${ORGS_TABLE}?${q3}`)).records || [];
    }
    if (matches.length > 1) return Response.json({ success: false, needs_review: true, reason: "multiple_crm_matches", org_id: orgId });
    const existing = matches[0];
    const fields: Record<string, any> = { "GAINPower Organization Record ID": orgId };
    if (name) fields["Organization Name"] = name;
    if (website) fields["Website"] = website;
    if (org.primary_location) fields["Address"] = org.primary_location;
    const payload = existing ? { records: [{ id: existing.id, fields }], typecast: true } : { records: [{ fields }], typecast: true };
    const result = await airtable(base44, `/${BASE_ID}/${ORGS_TABLE}`, { method: existing ? "PATCH" : "POST", body: JSON.stringify(payload) });
    return Response.json({ success: true, action: existing ? "updated" : "created", airtable_record_id: result.records?.[0]?.id, org_id: orgId });
  } catch (error) {
    console.error("syncOrganizationToGainiverse", error);
    return Response.json({ error: "sync_failed", detail: error?.message || String(error) }, { status: 500 });
  }
}
